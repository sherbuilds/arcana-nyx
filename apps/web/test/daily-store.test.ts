import { describe, expect, it } from "vitest";
import {
  LEGACY_HISTORY_KEY,
  LEGACY_TODAY_KEY,
  STORE_KEY,
  readStore,
  type DrawCandidate,
} from "@/lib/daily/record";
import {
  SETTLE_MS,
  clearTodayDraw,
  commitDailyDraw,
  loadDailyState,
} from "@/lib/daily/store";
import {
  deps,
  fakeLocks,
  flush,
  manualSleep,
  memoryStorage,
  sharedStorage,
} from "./daily-fixtures";

const fool: DrawCandidate = {
  cardId: "the-fool",
  orientation: "reversed",
  deckScope: "full",
};
const sun: DrawCandidate = {
  cardId: "the-sun",
  orientation: "upright",
  deckScope: "major",
};

const storedRecords = (raw: string | null | undefined) =>
  raw ? (JSON.parse(raw) as { records: { cardId: string }[] }).records : [];

describe("commit and restore", () => {
  it("writes a v1 record and restores it", async () => {
    const d = deps();
    const result = await commitDailyDraw(d, fool);
    expect(result.status).toBe("committed");
    expect(result.record).toEqual({
      v: 1,
      kind: "daily",
      date: "2026-06-01",
      tz: "Asia/Singapore",
      confirmedAt: new Date(2026, 5, 1, 9).toISOString(),
      deckScope: "full",
      cardId: "the-fool",
      orientation: "reversed",
    });

    const state = await loadDailyState(d);
    expect(state.mode).toBe("persistent");
    expect(state.todayRecord).toEqual(result.record);
    // Only ids are stored, never card objects.
    expect(d.storage!.getItem(STORE_KEY)).not.toContain('"name"');
  });

  it("waits SETTLE_MS after writing, before revealing", async () => {
    const waits: number[] = [];
    const d = deps({
      sleep: async (ms) => void waits.push(ms),
    });
    await commitDailyDraw(d, fool);
    expect(waits).toEqual([SETTLE_MS]);
  });

  it("never creates a second record when confirmed again", async () => {
    const d = deps();
    const first = await commitDailyDraw(d, fool);
    const again = await commitDailyDraw(d, sun);
    expect(again.status).toBe("existing");
    expect(again.record).toEqual(first.record);
    expect(storedRecords(d.storage!.getItem(STORE_KEY))).toHaveLength(1);
  });
});

describe("concurrent confirmation", () => {
  it("with Web Locks: the first commit wins and the second restores it", async () => {
    const shared = sharedStorage();
    const locks = fakeLocks();
    const settle = manualSleep();
    const tabA = deps({ storage: shared.tab(), locks, sleep: settle.sleep });
    const tabB = deps({ storage: shared.tab(), locks, sleep: settle.sleep });

    const a = commitDailyDraw(tabA, fool);
    const b = commitDailyDraw(tabB, sun);
    await flush();
    // A holds the lock while it settles; B is still waiting for it.
    expect(settle.pending()).toBe(1);
    expect(locks.grants()).toBe(1);

    shared.propagate(); // A's write reaches B's copy while A holds the lock.
    settle.releaseAll();
    const [resultA, resultB] = await Promise.all([a, b]);

    expect(resultA.status).toBe("committed");
    expect(resultB.status).toBe("existing");
    expect(resultB.record).toEqual(resultA.record);
    expect(storedRecords(shared.backend.get(STORE_KEY))).toEqual([
      expect.objectContaining({ cardId: "the-fool" }),
    ]);
  });

  it("without Web Locks, a stale read: both tabs end on the one stored draw", async () => {
    const shared = sharedStorage();
    const settle = manualSleep();
    const tabA = deps({
      storage: shared.tab(),
      locks: null,
      sleep: settle.sleep,
    });
    const tabB = deps({
      storage: shared.tab(),
      locks: null,
      sleep: settle.sleep,
    });

    // B reads before A's write reaches it, so both write: the race that
    // localStorage cannot prevent without a lock.
    const a = commitDailyDraw(tabA, fool);
    const b = commitDailyDraw(tabB, sun);
    await flush();
    expect(settle.pending()).toBe(2);

    shared.propagate(); // the last write (B's) is what is stored
    settle.releaseAll();
    const [resultA, resultB] = await Promise.all([a, b]);

    // Neither tab reveals a draw that is not in storage.
    expect(resultB.status).toBe("committed");
    expect(resultA.status).toBe("existing");
    expect(resultA.record).toEqual(resultB.record);
    expect(storedRecords(shared.backend.get(STORE_KEY))).toEqual([
      expect.objectContaining({ cardId: "the-sun" }),
    ]);
  });

  it("without Web Locks, a visible earlier draw is restored, not replaced", async () => {
    const shared = sharedStorage();
    const tabA = deps({ storage: shared.tab(), locks: null });
    const tabB = deps({ storage: shared.tab(), locks: null });
    const first = await commitDailyDraw(tabA, fool);
    shared.propagate();
    const second = await commitDailyDraw(tabB, sun);
    expect(second.status).toBe("existing");
    expect(second.record).toEqual(first.record);
  });

  it("falls back to an unlocked commit when the lock cannot be requested", async () => {
    const d = deps({
      locks: {
        request: () =>
          Promise.reject(new DOMException("denied", "SecurityError")),
      },
    });
    expect((await commitDailyDraw(d, fool)).status).toBe("committed");
  });
});

describe("storage failures", () => {
  it("unavailable storage: the draw is shown for this visit only", async () => {
    const d = deps({ storage: null });
    expect((await loadDailyState(d)).mode).toBe("unavailable");
    const result = await commitDailyDraw(d, fool);
    expect(result).toMatchObject({ status: "unsaved", reason: "unavailable" });
    expect(result.state.todayRecord?.cardId).toBe("the-fool");
  });

  it("a failed write changes nothing that was stored", async () => {
    const storage = memoryStorage();
    const d = deps({ storage });
    d.setNow(new Date(2026, 4, 31, 9));
    await commitDailyDraw(d, sun);
    const before = storage.getItem(STORE_KEY);

    storage.setItem = () => {
      throw new DOMException("full", "QuotaExceededError");
    };
    d.setNow(new Date(2026, 5, 1, 9));
    const result = await commitDailyDraw(d, fool);
    expect(result).toMatchObject({ status: "unsaved", reason: "write-failed" });
    expect(storage.getItem(STORE_KEY)).toBe(before);
  });

  it("corrupt JSON does not throw and is replaced by the next draw", async () => {
    const storage = memoryStorage({ [STORE_KEY]: "{not json" });
    const d = deps({ storage });
    expect((await loadDailyState(d)).records).toEqual([]);
    expect((await commitDailyDraw(d, fool)).status).toBe("committed");
  });

  it("a store from a newer version is never overwritten", async () => {
    const future = JSON.stringify({ v: 2, records: [{ anything: true }] });
    const storage = memoryStorage({ [STORE_KEY]: future });
    const d = deps({ storage });
    expect((await loadDailyState(d)).mode).toBe("unsupported");
    const result = await commitDailyDraw(d, fool);
    expect(result).toMatchObject({ status: "unsaved", reason: "unsupported" });
    expect(await clearTodayDraw(d)).toMatchObject({ mode: "unsupported" });
    expect(storage.getItem(STORE_KEY)).toBe(future);
  });

  it("keeps newer-version entries inside a v1 store when writing", async () => {
    const future = { v: 2, kind: "spread", cards: [] };
    const storage = memoryStorage({
      [STORE_KEY]: JSON.stringify({ v: 1, records: [future] }),
    });
    await commitDailyDraw(deps({ storage }), fool);
    expect(storedRecords(storage.getItem(STORE_KEY))).toEqual([
      expect.objectContaining({ cardId: "the-fool" }),
      future,
    ]);
  });
});

describe("migration", () => {
  const legacy = () =>
    memoryStorage({
      [LEGACY_TODAY_KEY]: JSON.stringify({
        date: "2026-06-01",
        card: { card: { id: "the-moon" }, orientation: "upright" },
      }),
      [LEGACY_HISTORY_KEY]: JSON.stringify([
        {
          date: "2026-06-01",
          cardId: "the-moon",
          orientation: "upright",
          deckScope: "major",
        },
        {
          date: "2026-05-31",
          cardId: "the-fool",
          orientation: "reversed",
          deckScope: "full",
        },
        { date: "2026-05-30", cardId: "tampered", orientation: "upright" },
      ]),
    });

  it("converts legacy data, then removes the legacy keys", async () => {
    const storage = legacy();
    const state = await loadDailyState(deps({ storage }));
    expect(state.todayRecord).toMatchObject({
      cardId: "the-moon",
      deckScope: "major",
      migrated: true,
    });
    expect(state.records.map((r) => r.date)).toEqual([
      "2026-06-01",
      "2026-05-31",
    ]);
    expect(storage.getItem(LEGACY_TODAY_KEY)).toBeNull();
    expect(storage.getItem(LEGACY_HISTORY_KEY)).toBeNull();
    expect(readStore(storage)).toMatchObject({ kind: "ok", corrupt: false });
  });

  it("is idempotent", async () => {
    const storage = legacy();
    const d = deps({ storage });
    const first = await loadDailyState(d);
    const raw = storage.getItem(STORE_KEY);
    const second = await loadDailyState(d);
    expect(second).toEqual(first);
    expect(storage.getItem(STORE_KEY)).toBe(raw);
  });

  it("keeps the legacy keys when the new store cannot be written", async () => {
    const storage = legacy();
    storage.setItem = () => {
      throw new DOMException("full", "QuotaExceededError");
    };
    const state = await loadDailyState(deps({ storage }));
    // The draw is still shown, and nothing is lost.
    expect(state.todayRecord?.cardId).toBe("the-moon");
    expect(storage.getItem(LEGACY_TODAY_KEY)).not.toBeNull();
    expect(storage.getItem(LEGACY_HISTORY_KEY)).not.toBeNull();
    expect(storage.getItem(STORE_KEY)).toBeNull();
  });

  it("keeps the legacy keys when the write does not read back", async () => {
    const storage = legacy();
    const setItem = storage.setItem;
    storage.setItem = (key, value) => setItem(key, value.slice(0, -1));
    await loadDailyState(deps({ storage }));
    expect(storage.getItem(LEGACY_HISTORY_KEY)).not.toBeNull();
  });

  it("finishes after an interrupted cleanup, without duplicates", async () => {
    const storage = legacy();
    const removeItem = storage.removeItem;
    storage.removeItem = () => {
      throw new Error("interrupted");
    };
    await loadDailyState(deps({ storage }));
    storage.removeItem = removeItem;
    const state = await loadDailyState(deps({ storage }));
    expect(state.records).toHaveLength(2);
    expect(storage.getItem(LEGACY_TODAY_KEY)).toBeNull();
  });

  it("merges legacy records into an existing store; v1 wins on the same date", async () => {
    const storage = legacy();
    const d = deps({ storage: memoryStorage() });
    await commitDailyDraw(d, fool); // v1 record for 2026-06-01
    storage.setItem(STORE_KEY, d.storage!.getItem(STORE_KEY)!);
    const state = await loadDailyState(deps({ storage }));
    expect(state.todayRecord?.cardId).toBe("the-fool");
    expect(state.records.map((r) => r.cardId)).toEqual([
      "the-fool",
      "the-fool",
    ]);
    expect(state.records[1]).toMatchObject({
      date: "2026-05-31",
      migrated: true,
    });
  });

  it("does not migrate over a store from a newer version", async () => {
    const storage = legacy();
    const future = JSON.stringify({ v: 3 });
    storage.setItem(STORE_KEY, future);
    expect((await loadDailyState(deps({ storage }))).mode).toBe("unsupported");
    expect(storage.getItem(STORE_KEY)).toBe(future);
    expect(storage.getItem(LEGACY_HISTORY_KEY)).not.toBeNull();
  });
});

describe("day boundary and time zones", () => {
  it("a new draw is available after local midnight", async () => {
    const d = deps();
    d.setNow(new Date(2026, 5, 1, 23, 59, 30));
    await commitDailyDraw(d, fool);
    expect((await loadDailyState(d)).todayRecord).not.toBeNull();

    d.setNow(new Date(2026, 5, 2, 0, 0, 1));
    const state = await loadDailyState(d);
    expect(state.today).toBe("2026-06-02");
    expect(state.todayRecord).toBeNull();
    expect(state.records[0]).toMatchObject({ date: "2026-06-01" });
    expect((await commitDailyDraw(d, sun)).status).toBe("committed");
  });

  it("a time zone change never rewrites earlier records", async () => {
    const storage = memoryStorage();
    let zone = "Asia/Singapore";
    const d = deps({ storage, timeZone: () => zone });
    const first = await commitDailyDraw(d, fool);

    zone = "America/New_York";
    d.setNow(new Date(2026, 5, 2, 9));
    const second = await commitDailyDraw(d, sun);
    expect(second.record.tz).toBe("America/New_York");

    const state = await loadDailyState(d);
    expect(state.records.find((r) => r.date === "2026-06-01")).toEqual(
      first.record,
    );
  });

  it("the development reset removes only today's record", async () => {
    const d = deps();
    d.setNow(new Date(2026, 4, 31, 9));
    await commitDailyDraw(d, sun);
    d.setNow(new Date(2026, 5, 1, 9));
    await commitDailyDraw(d, fool);
    const state = await clearTodayDraw(d);
    expect(state.todayRecord).toBeNull();
    expect(state.records.map((r) => r.date)).toEqual(["2026-05-31"]);
  });
});
