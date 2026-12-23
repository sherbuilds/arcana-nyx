import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCardById, type DrawnCard } from "@cometpisces/tarot-kit";
import {
  clearDailyDraw,
  getTodayKey,
  loadDailyDraw,
  loadDailyHistory,
  saveDailyDraw,
} from "@/lib/storage";

function createMemoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    clear: () => data.clear(),
  };
}

const fool = getCardById("the-fool")!;
const draw: DrawnCard = { card: fool, orientation: "reversed" };
let storage: ReturnType<typeof createMemoryStorage>;

beforeEach(() => {
  storage = createMemoryStorage();
  vi.stubGlobal("window", { localStorage: storage });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getTodayKey", () => {
  it("uses the local calendar date, not UTC", () => {
    // 00:30 local time on 5 March: in UTC+8 the UTC date is still 4 March.
    expect(getTodayKey(new Date(2026, 2, 5, 0, 30))).toBe("2026-03-05");
    expect(getTodayKey(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31");
  });
});

describe("daily draw", () => {
  it("saves and restores today's draw", () => {
    const today = new Date(2026, 5, 1, 9);
    saveDailyDraw(draw, "full", today);

    const restored = loadDailyDraw(today);
    expect(restored?.card.card.id).toBe("the-fool");
    expect(restored?.card.orientation).toBe("reversed");
  });

  it("forgets a draw from a previous day", () => {
    saveDailyDraw(draw, "full", new Date(2026, 5, 1, 23));
    expect(loadDailyDraw(new Date(2026, 5, 2, 0, 1))).toBeNull();
    expect(storage.getItem("arcana-nyx-daily-draw")).toBeNull();
  });

  it("clears today's draw", () => {
    saveDailyDraw(draw, "major");
    clearDailyDraw();
    expect(loadDailyDraw()).toBeNull();
  });

  it("ignores corrupted storage instead of throwing", () => {
    storage.setItem("arcana-nyx-daily-draw", "{not json");
    storage.setItem("arcana-nyx-daily-history", "{not json");
    expect(loadDailyDraw()).toBeNull();
    expect(loadDailyHistory()).toEqual([]);
    expect(() => saveDailyDraw(draw, "full")).not.toThrow();
  });

  it("keeps working when storage writes fail", () => {
    storage.setItem = () => {
      throw new Error("QuotaExceededError");
    };
    expect(() => saveDailyDraw(draw, "full")).not.toThrow();
  });
});

describe("history", () => {
  it("keeps one record per day, newest first", () => {
    saveDailyDraw(draw, "full", new Date(2026, 5, 1));
    saveDailyDraw(
      { card: getCardById("the-sun")!, orientation: "upright" },
      "major",
      new Date(2026, 5, 2),
    );
    const history = saveDailyDraw(
      { card: getCardById("the-moon")!, orientation: "upright" },
      "major",
      new Date(2026, 5, 2, 18),
    );

    expect(history.map((r) => [r.date, r.cardId])).toEqual([
      ["2026-06-02", "the-moon"],
      ["2026-06-01", "the-fool"],
    ]);
    expect(loadDailyHistory()).toEqual(history);
  });

  it("drops malformed records", () => {
    storage.setItem(
      "arcana-nyx-daily-history",
      JSON.stringify([
        { date: "2026-06-01", cardId: "the-fool", orientation: "upright" },
        { date: 3 },
        null,
      ]),
    );
    expect(loadDailyHistory()).toHaveLength(1);
  });

  it("caps the stored history", () => {
    let history: ReturnType<typeof saveDailyDraw> = [];
    for (let day = 1; day <= 40; day++) {
      history = saveDailyDraw(draw, "full", new Date(2026, 0, day));
    }
    expect(history).toHaveLength(30);
    expect(history[0].date).toBe("2026-02-09");
  });
});
