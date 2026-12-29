// Daily Draw persistence contract (MASTER_ROADMAP §7.4, MD-08). Pure
// functions only: reading, validating and converting stored data. Storage
// access, locking and timing live in ./store.ts.

import {
  getCardById,
  type CardOrientation,
  type DeckScope,
} from "@cometpisces/tarot-kit";

/** One key for all saved draws: `{ v: 1, records: [...] }`. */
export const STORE_KEY = "arcana-nyx-readings";
export const STORE_VERSION = 1;
/** Formats written before B-AN-04. Read once for migration, then removed. */
export const LEGACY_TODAY_KEY = "arcana-nyx-daily-draw";
export const LEGACY_HISTORY_KEY = "arcana-nyx-daily-history";
export const DAILY_KEYS = [
  STORE_KEY,
  LEGACY_TODAY_KEY,
  LEGACY_HISTORY_KEY,
] as const;
/** Same cap as before B-AN-04; history size is decided with MW-082/084. */
export const MAX_RECORDS = 30;

const SCOPES = [
  "full",
  "major",
  "minor",
] as const satisfies readonly DeckScope[];
const ORIENTATIONS = [
  "upright",
  "reversed",
] as const satisfies readonly CardOrientation[];

/** One confirmed daily draw. Card data is restored from tarot-kit by id. */
export interface DailyDrawRecordV1 {
  v: 1;
  kind: "daily";
  /** Local calendar date (YYYY-MM-DD) in `tz` when the draw was confirmed. */
  date: string;
  /** IANA time zone used to compute `date`. */
  tz: string;
  /** ISO 8601 UTC timestamp of the confirmation. */
  confirmedAt: string;
  deckScope: DeckScope;
  cardId: string;
  orientation: CardOrientation;
  /** Set on records converted from the legacy format, whose time is unknown. */
  migrated?: true;
}

export interface DrawCandidate {
  cardId: string;
  orientation: CardOrientation;
  deckScope: DeckScope;
}

export type StoreRead =
  | {
      kind: "ok";
      /** Valid records, newest first, one per date. */
      records: DailyDrawRecordV1[];
      /** Entries written by a newer app version: kept, never interpreted. */
      preserved: unknown[];
      /** The key held something unreadable (it is replaced on next write). */
      corrupt: boolean;
      /** Exactly what is stored, to confirm a write by reading it back. */
      raw: string | null;
    }
  /** The whole store comes from a newer app version: read-only. */
  | { kind: "unsupported" }
  /** localStorage cannot be read at all (blocked, disabled, SSR). */
  | { kind: "unavailable" };

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

// --- dates and time zones -------------------------------------------------

/** The device's local calendar date. The daily draw resets at local midnight. */
export function localDateKey(now: Date): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Milliseconds from `now` until the next local midnight. */
export function msUntilNextLocalMidnight(now: Date): number {
  const next = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0,
  );
  return next.getTime() - now.getTime();
}

export function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function isValidLocalDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return (
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d
  );
}

export function isValidTimeZone(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0) {
    return false;
  }
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

function isTimestamp(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T/.test(value) &&
    !Number.isNaN(Date.parse(value))
  );
}

// --- validation -----------------------------------------------------------

export const isOrientation = (value: unknown): value is CardOrientation =>
  ORIENTATIONS.includes(value as CardOrientation);

export const isDeckScope = (value: unknown): value is DeckScope =>
  SCOPES.includes(value as DeckScope);

/** A known card id that the deck scope could have produced. */
function isCardInScope(cardId: unknown, scope: DeckScope): cardId is string {
  if (typeof cardId !== "string") {
    return false;
  }
  const card = getCardById(cardId);
  return !!card && (scope === "full" || card.arcana === scope);
}

/** Returns a clean v1 record, or null if anything is missing or invalid. */
export function parseRecord(value: unknown): DailyDrawRecordV1 | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  const r = value as Record<string, unknown>;
  if (
    r.v !== 1 ||
    r.kind !== "daily" ||
    !isValidLocalDate(r.date) ||
    !isValidTimeZone(r.tz) ||
    !isTimestamp(r.confirmedAt) ||
    !isDeckScope(r.deckScope) ||
    !isOrientation(r.orientation) ||
    !isCardInScope(r.cardId, r.deckScope)
  ) {
    return null;
  }
  const record: DailyDrawRecordV1 = {
    v: 1,
    kind: "daily",
    date: r.date,
    tz: r.tz,
    confirmedAt: r.confirmedAt,
    deckScope: r.deckScope,
    cardId: r.cardId,
    orientation: r.orientation,
  };
  if (r.migrated === true) {
    record.migrated = true;
  }
  return record;
}

/** Newest first, one record per date (the first one seen wins), capped. */
export function normaliseRecords(
  records: DailyDrawRecordV1[],
): DailyDrawRecordV1[] {
  const byDate = new Map<string, DailyDrawRecordV1>();
  for (const record of records) {
    if (!byDate.has(record.date)) {
      byDate.set(record.date, record);
    }
  }
  return [...byDate.values()]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, MAX_RECORDS);
}

const isFromNewerVersion = (entry: unknown) =>
  !!entry &&
  typeof entry === "object" &&
  typeof (entry as { v?: unknown }).v === "number" &&
  (entry as { v: number }).v > STORE_VERSION;

/** Reads the v1 store. Never throws. */
export function readStore(storage: StorageLike | null): StoreRead {
  if (!storage) {
    return { kind: "unavailable" };
  }
  let raw: string | null;
  try {
    raw = storage.getItem(STORE_KEY);
  } catch {
    return { kind: "unavailable" };
  }
  const empty = (corrupt: boolean): StoreRead => ({
    kind: "ok",
    records: [],
    preserved: [],
    corrupt,
    raw,
  });
  if (raw === null) {
    return empty(false);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return empty(true);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return empty(true);
  }
  const doc = parsed as { v?: unknown; records?: unknown };
  if (doc.v !== STORE_VERSION) {
    return typeof doc.v === "number" && doc.v > STORE_VERSION
      ? { kind: "unsupported" }
      : empty(true);
  }
  if (!Array.isArray(doc.records)) {
    return empty(true);
  }

  const records: DailyDrawRecordV1[] = [];
  const preserved: unknown[] = [];
  for (const entry of doc.records) {
    if (isFromNewerVersion(entry)) {
      preserved.push(entry);
    } else {
      const record = parseRecord(entry);
      if (record) {
        records.push(record);
      }
    }
  }
  return {
    kind: "ok",
    records: normaliseRecords(records),
    preserved,
    corrupt: false,
    raw,
  };
}

export function serialiseStore(
  records: DailyDrawRecordV1[],
  preserved: unknown[],
): string {
  return JSON.stringify({
    v: STORE_VERSION,
    records: [...normaliseRecords(records), ...preserved],
  });
}

// --- legacy format (before B-AN-04) ---------------------------------------

function safeParse(storage: StorageLike, key: string): unknown {
  try {
    const raw = storage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Local noon of `date` as an ISO timestamp: legacy records have no time. */
function legacyTimestamp(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d, 12).toISOString();
}

function fromLegacy(
  value: unknown,
  timeZone: string,
): DailyDrawRecordV1 | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const r = value as Record<string, unknown>;
  if (!isValidLocalDate(r.date)) {
    return null;
  }
  return parseRecord({
    v: 1,
    kind: "daily",
    date: r.date,
    tz: timeZone,
    confirmedAt: legacyTimestamp(r.date),
    // Early legacy records had no scope; any card is valid for "full".
    deckScope: isDeckScope(r.deckScope) ? r.deckScope : "full",
    cardId: r.cardId,
    orientation: r.orientation,
    migrated: true,
  });
}

/**
 * Converts the legacy keys: history `[{date, cardId, orientation,
 * deckScope}]` and today's draw `{date, card: {card: {id}, orientation}}`.
 * Invalid entries are skipped; `present` says whether either key exists.
 */
export function readLegacy(
  storage: StorageLike,
  timeZone: string,
): { present: boolean; records: DailyDrawRecordV1[] } {
  let present = false;
  try {
    present =
      storage.getItem(LEGACY_TODAY_KEY) !== null ||
      storage.getItem(LEGACY_HISTORY_KEY) !== null;
  } catch {
    return { present: false, records: [] };
  }
  if (!present) {
    return { present, records: [] };
  }

  const records: DailyDrawRecordV1[] = [];
  const history = safeParse(storage, LEGACY_HISTORY_KEY);
  if (Array.isArray(history)) {
    for (const entry of history) {
      const record = fromLegacy(entry, timeZone);
      if (record) {
        records.push(record);
      }
    }
  }

  const today = safeParse(storage, LEGACY_TODAY_KEY) as {
    date?: unknown;
    card?: { card?: { id?: unknown }; orientation?: unknown };
  } | null;
  if (today && typeof today === "object") {
    const sameDay = records.find((r) => r.date === today.date);
    const record = fromLegacy(
      {
        date: today.date,
        cardId: today.card?.card?.id,
        orientation: today.card?.orientation,
        deckScope: sameDay?.deckScope,
      },
      timeZone,
    );
    // History is written together with today's key and also has the scope,
    // so it wins when both describe the same day.
    if (record && !sameDay) {
      records.push(record);
    }
  }
  return { present, records: normaliseRecords(records) };
}
