import { describe, expect, it } from "vitest";
import {
  LEGACY_HISTORY_KEY,
  LEGACY_TODAY_KEY,
  MAX_RECORDS,
  STORE_KEY,
  isValidLocalDate,
  isValidTimeZone,
  localDateKey,
  msUntilNextLocalMidnight,
  normaliseRecords,
  parseRecord,
  readLegacy,
  readStore,
  serialiseStore,
  type DailyDrawRecordV1,
} from "@/lib/daily/record";
import { activeSelectionId } from "@/app/[lang]/daily/utils";
import { memoryStorage } from "./daily-fixtures";

const valid: DailyDrawRecordV1 = {
  v: 1,
  kind: "daily",
  date: "2026-06-01",
  tz: "Asia/Singapore",
  confirmedAt: "2026-06-01T01:00:00.000Z",
  deckScope: "major",
  cardId: "the-fool",
  orientation: "reversed",
};

describe("dates", () => {
  it("uses the local calendar date, not UTC", () => {
    expect(localDateKey(new Date(2026, 2, 5, 0, 30))).toBe("2026-03-05");
    expect(localDateKey(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31");
  });

  it("counts down to the next local midnight", () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 5, 1, 23, 59, 59))).toBe(
      1000,
    );
    expect(msUntilNextLocalMidnight(new Date(2026, 5, 1, 0, 0, 0))).toBe(
      24 * 60 * 60 * 1000,
    );
  });

  it("validates dates and time zones", () => {
    expect(isValidLocalDate("2026-02-28")).toBe(true);
    expect(isValidLocalDate("2026-02-30")).toBe(false);
    expect(isValidLocalDate("2026-6-1")).toBe(false);
    expect(isValidTimeZone("Asia/Taipei")).toBe(true);
    expect(isValidTimeZone("Mars/Olympus")).toBe(false);
    expect(isValidTimeZone("")).toBe(false);
  });
});

describe("record validation", () => {
  it("accepts a valid record and returns a clean copy", () => {
    expect(parseRecord({ ...valid, extra: "dropped" })).toEqual(valid);
  });

  it.each([
    ["unknown card id", { cardId: "the-joker" }],
    ["card outside its deck scope", { cardId: "ace-of-cups" }],
    ["bad orientation", { orientation: "sideways" }],
    ["unknown deck scope", { deckScope: "tarot" }],
    ["impossible date", { date: "2026-13-01" }],
    ["unknown time zone", { tz: "Nowhere/Land" }],
    ["bad timestamp", { confirmedAt: "yesterday" }],
    ["other schema version", { v: 2 }],
    ["other kind", { kind: "spread" }],
  ])("rejects a record with an %s", (_, change) => {
    expect(parseRecord({ ...valid, ...change })).toBeNull();
  });

  it("rejects non-objects", () => {
    for (const value of [null, 3, "x", [valid]]) {
      expect(parseRecord(value)).toBeNull();
    }
  });
});

describe("reading the store", () => {
  it("treats a missing key as empty", () => {
    expect(readStore(memoryStorage())).toMatchObject({
      kind: "ok",
      records: [],
      corrupt: false,
    });
  });

  it("reports unavailable storage instead of throwing", () => {
    expect(readStore(null)).toEqual({ kind: "unavailable" });
    const blocked = memoryStorage();
    blocked.getItem = () => {
      throw new Error("SecurityError");
    };
    expect(readStore(blocked)).toEqual({ kind: "unavailable" });
  });

  it.each([
    ["corrupt JSON", "{not json"],
    ["an array", "[]"],
    ["no version", JSON.stringify({ records: [] })],
    ["records that are not a list", JSON.stringify({ v: 1, records: "x" })],
  ])("treats %s as corrupt, never throwing", (_, raw) => {
    const storage = memoryStorage({ [STORE_KEY]: raw });
    expect(readStore(storage)).toMatchObject({
      kind: "ok",
      records: [],
      corrupt: true,
    });
  });

  it("leaves a store from a newer app version alone", () => {
    const storage = memoryStorage({
      [STORE_KEY]: JSON.stringify({ v: 2, anything: true }),
    });
    expect(readStore(storage)).toEqual({ kind: "unsupported" });
  });

  it("keeps valid records, drops invalid ones, preserves newer entries", () => {
    const future = { v: 2, kind: "spread", cards: [] };
    const storage = memoryStorage({
      [STORE_KEY]: JSON.stringify({
        v: 1,
        records: [
          { ...valid, date: "2026-05-30" },
          { ...valid, cardId: "the-joker", date: "2026-05-31" },
          future,
          valid,
          { ...valid, cardId: "the-sun" }, // a second record for the same date
        ],
      }),
    });
    const read = readStore(storage);
    if (read.kind !== "ok") throw new Error(read.kind);
    expect(read.records.map((r) => [r.date, r.cardId])).toEqual([
      ["2026-06-01", "the-fool"],
      ["2026-05-30", "the-fool"],
    ]);
    expect(read.preserved).toEqual([future]);
  });

  it("round-trips through serialiseStore and caps the history", () => {
    const many = Array.from({ length: 40 }, (_, i) => ({
      ...valid,
      date: localDateKey(new Date(2026, 0, i + 1)),
    }));
    const storage = memoryStorage({ [STORE_KEY]: serialiseStore(many, []) });
    const read = readStore(storage);
    if (read.kind !== "ok") throw new Error(read.kind);
    expect(read.records).toHaveLength(MAX_RECORDS);
    expect(read.records[0].date).toBe("2026-02-09");
    expect(normaliseRecords(read.records)).toEqual(read.records);
  });
});

describe("legacy format", () => {
  const legacyToday = {
    date: "2026-06-02",
    card: {
      card: { id: "the-moon", name: { en: "The Moon" } },
      orientation: "upright",
    },
  };
  const legacyHistory = [
    {
      date: "2026-06-02",
      cardId: "the-moon",
      orientation: "upright",
      deckScope: "major",
    },
    { date: "2026-06-01", cardId: "the-fool", orientation: "reversed" },
    { date: "2026-05-31", cardId: "the-joker", orientation: "upright" },
    { date: 3 },
    null,
  ];

  it("converts history and today's draw to v1 records", () => {
    const storage = memoryStorage({
      [LEGACY_TODAY_KEY]: JSON.stringify(legacyToday),
      [LEGACY_HISTORY_KEY]: JSON.stringify(legacyHistory),
    });
    const { present, records } = readLegacy(storage, "Asia/Taipei");
    expect(present).toBe(true);
    expect(records).toEqual([
      {
        v: 1,
        kind: "daily",
        date: "2026-06-02",
        tz: "Asia/Taipei",
        confirmedAt: new Date(2026, 5, 2, 12).toISOString(),
        deckScope: "major",
        cardId: "the-moon",
        orientation: "upright",
        migrated: true,
      },
      expect.objectContaining({
        date: "2026-06-01",
        cardId: "the-fool",
        // No scope in early records: "full" accepts any card.
        deckScope: "full",
        migrated: true,
      }),
    ]);
  });

  it("uses today's key when history is missing or corrupt", () => {
    const storage = memoryStorage({
      [LEGACY_TODAY_KEY]: JSON.stringify(legacyToday),
      [LEGACY_HISTORY_KEY]: "{not json",
    });
    expect(readLegacy(storage, "UTC").records).toEqual([
      expect.objectContaining({ cardId: "the-moon", deckScope: "full" }),
    ]);
  });

  it("reports absent legacy keys", () => {
    expect(readLegacy(memoryStorage(), "UTC")).toEqual({
      present: false,
      records: [],
    });
  });
});

describe("pending selection", () => {
  const deck = [{ id: "the-fool" }, { id: "the-sun" }];
  const today = { today: "2026-06-01", todayRecord: null };

  it("holds a selection for a card in the current deck, on its day", () => {
    expect(
      activeSelectionId({ cardId: "the-sun", day: "2026-06-01" }, today, deck),
    ).toBe("the-sun");
  });

  it("drops it once today has a draw (for example from another tab)", () => {
    expect(
      activeSelectionId(
        { cardId: "the-sun", day: "2026-06-01" },
        { ...today, todayRecord: valid },
        deck,
      ),
    ).toBeNull();
  });

  it("drops it after midnight", () => {
    expect(
      activeSelectionId({ cardId: "the-sun", day: "2026-05-31" }, today, deck),
    ).toBeNull();
  });

  it("drops it when the deck no longer holds the card (new scope)", () => {
    expect(
      activeSelectionId(
        { cardId: "ace-of-cups", day: "2026-06-01" },
        today,
        deck,
      ),
    ).toBeNull();
  });

  it("is empty before storage has been read", () => {
    expect(
      activeSelectionId({ cardId: "the-sun", day: "2026-06-01" }, null, deck),
    ).toBeNull();
  });
});
