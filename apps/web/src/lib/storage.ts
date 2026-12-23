import {
  getCardById,
  type CardOrientation,
  type DeckScope,
  type DrawnCard,
} from "@cometpisces/tarot-kit";

const DAILY_DRAW_KEY = "arcana-nyx-daily-draw";
const DAILY_HISTORY_KEY = "arcana-nyx-daily-history";
const MAX_HISTORY = 30;

export interface DailyHistoryRecord {
  date: string;
  cardId: string;
  orientation: CardOrientation;
  deckScope: DeckScope;
}

interface StoredDailyDraw {
  date: string;
  card: DrawnCard;
}

// Use the user's local calendar date (not UTC) so the daily draw resets at local midnight.
export const getTodayKey = (now: Date = new Date()): string => {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};

// localStorage can be missing (SSR), blocked, full, or hold corrupted JSON.
// None of those should break the page, so every access goes through these.
function readJson<T>(key: string): T | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: the draw still works for this visit.
  }
}

function isHistoryRecord(value: unknown): value is DailyHistoryRecord {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.date === "string" &&
    typeof record.cardId === "string" &&
    (record.orientation === "upright" || record.orientation === "reversed")
  );
}

export const loadDailyHistory = (): DailyHistoryRecord[] => {
  const stored = readJson<unknown>(DAILY_HISTORY_KEY);
  return Array.isArray(stored) ? stored.filter(isHistoryRecord) : [];
};

/** Saves today's draw and returns the updated history (newest first). */
export const saveDailyDraw = (
  draw: DrawnCard,
  deckScope: DeckScope,
  now: Date = new Date(),
): DailyHistoryRecord[] => {
  const record: DailyHistoryRecord = {
    date: getTodayKey(now),
    cardId: draw.card.id,
    orientation: draw.orientation,
    deckScope,
  };

  writeJson(DAILY_DRAW_KEY, { date: record.date, card: draw });

  const history = [
    record,
    ...loadDailyHistory().filter((item) => item.date !== record.date),
  ].slice(0, MAX_HISTORY);
  writeJson(DAILY_HISTORY_KEY, history);
  return history;
};

export const loadDailyDraw = (
  now: Date = new Date(),
): StoredDailyDraw | null => {
  const stored = readJson<StoredDailyDraw>(DAILY_DRAW_KEY);
  if (!stored || typeof stored.date !== "string" || !stored.card?.card) {
    return null;
  }

  if (stored.date !== getTodayKey(now)) {
    clearDailyDraw();
    return null;
  }

  // Re-read the card from the package so saved draws pick up data fixes.
  const card = getCardById(stored.card.card.id) ?? stored.card.card;
  return { date: stored.date, card: { ...stored.card, card } };
};

export const clearDailyDraw = () => {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(DAILY_DRAW_KEY);
  } catch {
    // Ignore blocked storage.
  }
};
