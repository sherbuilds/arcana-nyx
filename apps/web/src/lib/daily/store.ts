// Loading, migrating and committing the daily draw (MW-005, MW-006).
//
// Concurrency model:
// - Every read-check-write runs inside an exclusive Web Lock shared by all
//   tabs of this origin. Inside it, storage is re-read and re-validated; if a
//   valid record for today exists, it is returned and nothing is written, so
//   the first committed draw establishes the day.
// - A commit writes, reads the value back, then waits SETTLE_MS before a
//   final read, still inside the lock. The card is revealed only from that
//   final read. The wait gives a write from another tab time to become
//   visible, since localStorage reaches other tabs asynchronously in some
//   browsers.
// - Without Web Locks (very old browsers), the same steps run unlocked.
//   That narrows the race but cannot close it, because localStorage has no
//   compare-and-swap. If two tabs write in the same instant, both read the
//   final stored value and show that one card. See MASTER_ROADMAP §7.4.
//
// Dependencies are injected so that tests can control storage, locks and time.

import {
  LEGACY_HISTORY_KEY,
  LEGACY_TODAY_KEY,
  STORE_KEY,
  deviceTimeZone,
  localDateKey,
  normaliseRecords,
  readLegacy,
  readStore,
  serialiseStore,
  type DailyDrawRecordV1,
  type DrawCandidate,
  type StorageLike,
} from "./record";

export const LOCK_NAME = "arcana-nyx:daily-draw";
export const SETTLE_MS = 250;

export interface LockManagerLike {
  request<T>(
    name: string,
    options: { mode: "exclusive" },
    callback: () => Promise<T>,
  ): Promise<T>;
}

export interface DailyDeps {
  storage: StorageLike | null;
  locks: LockManagerLike | null;
  now: () => Date;
  timeZone: () => string;
  sleep: (ms: number) => Promise<void>;
}

/**
 * persistent: saved draws can be read and written.
 * unavailable: localStorage is blocked or missing; draws last for this visit.
 * unsupported: the store was written by a newer app version; it is left
 * untouched, and draws last for this visit.
 */
export type StorageMode = "persistent" | "unavailable" | "unsupported";

export interface DailyState {
  mode: StorageMode;
  /** Today's local date key at evaluation time. */
  today: string;
  todayRecord: DailyDrawRecordV1 | null;
  /** All valid records, newest first (today's included). */
  records: DailyDrawRecordV1[];
}

export type CommitResult =
  /** This tab's draw is now the stored draw for today. */
  | { status: "committed"; record: DailyDrawRecordV1; state: DailyState }
  /** Another tab committed first; `record` is that draw. Nothing was written. */
  | { status: "existing"; record: DailyDrawRecordV1; state: DailyState }
  /** The draw could not be saved; it is shown for this visit only. */
  | {
      status: "unsaved";
      reason: "unavailable" | "unsupported" | "write-failed";
      record: DailyDrawRecordV1;
      state: DailyState;
    };

export function browserDeps(): DailyDeps {
  let storage: StorageLike | null = null;
  try {
    // Reading the property itself throws when storage is blocked.
    storage = typeof window === "undefined" ? null : window.localStorage;
  } catch {
    storage = null;
  }
  const locks =
    typeof navigator !== "undefined" &&
    typeof navigator.locks?.request === "function"
      ? (navigator.locks as unknown as LockManagerLike)
      : null;
  return {
    storage,
    locks,
    now: () => new Date(),
    timeZone: deviceTimeZone,
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  };
}

/** Runs `task` under the exclusive lock, or directly without Web Locks. */
async function withLock<T>(
  deps: DailyDeps,
  task: () => Promise<T>,
): Promise<T> {
  if (deps.locks) {
    let started = false;
    try {
      return await deps.locks.request(LOCK_NAME, { mode: "exclusive" }, () => {
        started = true;
        return task();
      });
    } catch (error) {
      // The lock could not be requested at all (for example, a sandboxed
      // frame): fall back. Errors from the task itself are not retried.
      if (started) {
        throw error;
      }
    }
  }
  return task();
}

function writeAndConfirm(storage: StorageLike, value: string): boolean {
  try {
    storage.setItem(STORE_KEY, value);
    return storage.getItem(STORE_KEY) === value;
  } catch {
    return false;
  }
}

function removeLegacyKeys(storage: StorageLike) {
  for (const key of [LEGACY_TODAY_KEY, LEGACY_HISTORY_KEY]) {
    try {
      storage.removeItem(key);
    } catch {
      // A later load retries; migration is idempotent.
    }
  }
}

const toState = (
  mode: StorageMode,
  today: string,
  records: DailyDrawRecordV1[],
): DailyState => ({
  mode,
  today,
  todayRecord: records.find((r) => r.date === today) ?? null,
  records,
});

/**
 * Reads the store and completes any pending legacy migration. The caller
 * holds the lock. Legacy keys are removed only after the merged v1 store has
 * been written and read back unchanged. If that fails, the merged records
 * are still used for this visit, and the next load tries again.
 */
function loadLocked(deps: DailyDeps): {
  state: DailyState;
  preserved: unknown[];
} {
  const today = localDateKey(deps.now());
  const read = readStore(deps.storage);
  if (read.kind !== "ok" || !deps.storage) {
    const mode = read.kind === "unsupported" ? "unsupported" : "unavailable";
    return { state: toState(mode, today, []), preserved: [] };
  }

  let records = read.records;
  const legacy = readLegacy(deps.storage, deps.timeZone());
  if (legacy.present) {
    // A v1 record wins over a legacy record for the same date.
    records = normaliseRecords([...read.records, ...legacy.records]);
    if (
      writeAndConfirm(deps.storage, serialiseStore(records, read.preserved))
    ) {
      removeLegacyKeys(deps.storage);
    }
  }
  return {
    state: toState("persistent", today, records),
    preserved: read.preserved,
  };
}

export function loadDailyState(deps: DailyDeps): Promise<DailyState> {
  return withLock(deps, async () => loadLocked(deps).state);
}

const isSameRecord = (a: DailyDrawRecordV1, b: DailyDrawRecordV1) =>
  a.confirmedAt === b.confirmedAt &&
  a.cardId === b.cardId &&
  a.orientation === b.orientation;

/** Confirms a draw for today. The only operation that writes a new draw. */
export function commitDailyDraw(
  deps: DailyDeps,
  candidate: DrawCandidate,
): Promise<CommitResult> {
  return withLock(deps, async () => {
    const { state: before, preserved } = loadLocked(deps);
    const now = deps.now();
    const record: DailyDrawRecordV1 = {
      v: 1,
      kind: "daily",
      date: before.today,
      tz: deps.timeZone(),
      confirmedAt: now.toISOString(),
      deckScope: candidate.deckScope,
      cardId: candidate.cardId,
      orientation: candidate.orientation,
    };
    const unsaved = (
      reason: "unavailable" | "unsupported" | "write-failed",
    ): CommitResult => ({
      status: "unsaved",
      reason,
      record,
      state: { ...before, todayRecord: record },
    });

    if (before.mode !== "persistent" || !deps.storage) {
      return unsaved(
        before.mode === "unsupported" ? "unsupported" : "unavailable",
      );
    }
    if (before.todayRecord) {
      return { status: "existing", record: before.todayRecord, state: before };
    }
    if (
      !writeAndConfirm(
        deps.storage,
        serialiseStore([record, ...before.records], preserved),
      )
    ) {
      return unsaved("write-failed");
    }

    await deps.sleep(SETTLE_MS);
    const after = loadLocked(deps).state;
    const stored = after.records.find((r) => r.date === record.date) ?? null;
    if (stored && isSameRecord(stored, record)) {
      return { status: "committed", record: stored, state: after };
    }
    if (stored) {
      // Another tab's write landed (possible only without Web Locks):
      // show the stored draw, never this tab's overwritten one.
      return { status: "existing", record: stored, state: after };
    }
    // Storage was cleared in the meantime.
    return unsaved("write-failed");
  });
}

/** Development-only reset: removes today's record. */
export function clearTodayDraw(deps: DailyDeps): Promise<DailyState> {
  return withLock(deps, async () => {
    const { state, preserved } = loadLocked(deps);
    if (state.mode !== "persistent" || !deps.storage || !state.todayRecord) {
      return state;
    }
    const records = state.records.filter((r) => r.date !== state.today);
    writeAndConfirm(deps.storage, serialiseStore(records, preserved));
    return toState("persistent", state.today, records);
  });
}
