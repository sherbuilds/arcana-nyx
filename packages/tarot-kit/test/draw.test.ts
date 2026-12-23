import { describe, expect, it } from "vitest";
import {
  drawCards,
  drawCardsFrom,
  drawRandomCardFrom,
  getAllCards,
  getCardById,
  getCardMeaning,
  getCardsByScope,
  getDeckByScope,
  getLocalizedText,
  getRandomOrientation,
  shuffleCards,
  validateUniqueCardIds,
} from "../src/index.js";

const cards = getAllCards();

describe("card data", () => {
  it("has the full 78-card deck with unique ids", () => {
    expect(cards).toHaveLength(78);
    expect(() => validateUniqueCardIds()).not.toThrow();
  });

  it("splits into 22 major and 56 minor arcana", () => {
    expect(getCardsByScope(cards, "major")).toHaveLength(22);
    expect(getCardsByScope(cards, "minor")).toHaveLength(56);
    expect(getCardsByScope(cards, "full")).toHaveLength(78);
  });

  it("gives every minor card a suit and no major card one", () => {
    for (const card of cards) {
      if (card.arcana === "major") {
        expect(card.suit).toBeNull();
      } else {
        expect(["wands", "cups", "swords", "pentacles"]).toContain(card.suit);
      }
    }
  });

  it("finds cards by id", () => {
    expect(getCardById("the-fool")?.name.en).toBe("The Fool");
    expect(getCardById("not-a-card")).toBeUndefined();
  });
});

describe("shuffleCards", () => {
  it("returns a new array with the same cards", () => {
    const shuffled = shuffleCards(cards);
    expect(shuffled).not.toBe(cards);
    expect(new Set(shuffled.map((c) => c.id))).toEqual(
      new Set(cards.map((c) => c.id)),
    );
  });
});

describe("getDeckByScope", () => {
  it("returns a copy, shuffled only when asked", () => {
    const deck = getDeckByScope(cards, "major");
    expect(deck).not.toBe(cards);
    expect(deck.map((c) => c.id)).toEqual(
      getCardsByScope(cards, "major").map((c) => c.id),
    );
    expect(getDeckByScope(cards, "minor", true)).toHaveLength(56);
  });
});

describe("drawing", () => {
  it("draws without replacement and never more than the deck", () => {
    const drawn = drawCardsFrom(cards.slice(0, 5), 10);
    expect(drawn).toHaveLength(5);
    expect(new Set(drawn.map((d) => d.card.id)).size).toBe(5);
    expect(drawCards(3)).toHaveLength(3);
  });

  it("throws when drawing from an empty list", () => {
    expect(() => drawRandomCardFrom([])).toThrow();
  });

  it("only produces valid orientations", () => {
    for (let i = 0; i < 50; i++) {
      expect(["upright", "reversed"]).toContain(getRandomOrientation());
    }
  });

  it("returns the meaning for the drawn orientation and language", () => {
    const card = cards[0];
    expect(getCardMeaning({ card, orientation: "reversed" }, "zh")).toBe(
      card.meaning.reversed.zh,
    );
    expect(getLocalizedText(card.name)).toBe(card.name.en);
  });
});
