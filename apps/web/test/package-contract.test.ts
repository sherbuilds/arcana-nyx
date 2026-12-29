// Consumer contract: the parts of the installed @cometpisces packages that
// Arcana Nyx relies on. These run against whatever version is installed, so
// adopting a new release (or testing a packed tarball) re-checks them.
// Behaviour the packages test themselves is covered only where the app
// depends on it.
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, expectTypeOf, it } from "vitest";
import * as kit from "@cometpisces/tarot-kit";
import type {
  CardOrientation,
  DeckScope,
  DrawnCard,
  MinorArcanaSuit,
  SupportedLanguage,
  TarotCard,
  TarotCardContextualMeanings,
  TarotCardReadingAspects,
} from "@cometpisces/tarot-kit";
import * as images from "@cometpisces/tarot-kit-images";
import { CARD_ASPECT_RATIO, getCardImageUrl } from "@/lib/cardImages";
import { CARD_IMAGE_DIR } from "@/lib/card-image-dir.mjs";
import {
  ASPECT_KEYS,
  CONTEXT_KEYS,
  checkDeck,
  checkImages,
  checkLocalisation,
  satisfiesCaret,
} from "./contract/checks";

const appRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const appManifest = JSON.parse(
  readFileSync(join(appRoot, "package.json"), "utf8"),
);
// The installed folder, found as Node finds it from the app. Published
// tarot-kit 0.3.0 does not export ./package.json, so require.resolve of that
// subpath is not available on every supported version.
const packageDir = (name: string) =>
  realpathSync(join(appRoot, "node_modules", name));
const imagesDir = join(packageDir("@cometpisces/tarot-kit-images"), "images");
const publicImagesDir = join(appRoot, "public", CARD_IMAGE_DIR);

const cards = kit.getAllCards();

describe("installed packages", () => {
  it.each(["@cometpisces/tarot-kit", "@cometpisces/tarot-kit-images"])(
    "%s resolves and satisfies the app's range",
    (name) => {
      const installed = JSON.parse(
        readFileSync(join(packageDir(name), "package.json"), "utf8"),
      ).version;
      expect(satisfiesCaret(installed, appManifest.dependencies[name])).toBe(
        true,
      );
    },
  );

  it("exposes every runtime export the app imports", () => {
    for (const name of [
      "getAllCards",
      "getCardById",
      "getDeckByScope",
      "getLocalizedText",
      "getRandomOrientation",
      "shuffleCards",
    ] as const) {
      expect(typeof kit[name], name).toBe("function");
    }
    expect(typeof images.getImagePath).toBe("function");
  });

  it("keeps the type contracts the app compiles against", () => {
    expectTypeOf<SupportedLanguage>().toEqualTypeOf<"en" | "zh">();
    expectTypeOf<CardOrientation>().toEqualTypeOf<"upright" | "reversed">();
    expectTypeOf<DeckScope>().toEqualTypeOf<"full" | "major" | "minor">();
    expectTypeOf<MinorArcanaSuit>().toEqualTypeOf<
      "wands" | "cups" | "swords" | "pentacles"
    >();
    expectTypeOf<keyof TarotCardReadingAspects>().toEqualTypeOf<
      (typeof ASPECT_KEYS)[number]
    >();
    expectTypeOf<keyof TarotCardContextualMeanings>().toEqualTypeOf<
      (typeof CONTEXT_KEYS)[number]
    >();
    expectTypeOf<DrawnCard>().toEqualTypeOf<{
      card: TarotCard;
      orientation: CardOrientation;
    }>();
    expectTypeOf<TarotCard>().toHaveProperty("id").toEqualTypeOf<string>();
    expectTypeOf<TarotCard>()
      .toHaveProperty("suit")
      .toEqualTypeOf<MinorArcanaSuit | null>();
    expectTypeOf(kit.getCardById).returns.toEqualTypeOf<
      TarotCard | undefined
    >();
    expectTypeOf(images.getImagePath).returns.toEqualTypeOf<
      string | undefined
    >();
  });
});

describe("card data", () => {
  it("has the full deck with unique slug ids", () => {
    expect(checkDeck(cards)).toEqual([]);
  });

  it("has every text the app renders in English and Chinese", () => {
    expect(checkLocalisation(cards)).toEqual([]);
  });

  it("looks up every card by id, and nothing else", () => {
    for (const card of cards) expect(kit.getCardById(card.id)).toBe(card);
    expect(kit.getCardById("not-a-card")).toBeUndefined();
  });

  it("localises through getLocalizedText", () => {
    const fool = kit.getCardById("the-fool")!;
    expect(kit.getLocalizedText(fool.name, "en")).toBe("The Fool");
    expect(kit.getLocalizedText(fool.name, "zh")).toBe(fool.name.zh);
  });
});

describe("deck helpers the Daily Draw uses", () => {
  it("filters by scope and returns copies", () => {
    const counts = { full: 78, major: 22, minor: 56 } as const;
    for (const scope of ["full", "major", "minor"] as const) {
      const deck = kit.getDeckByScope(cards, scope);
      expect(deck).toHaveLength(counts[scope]);
      expect(deck).not.toBe(cards);
      expect(kit.getDeckByScope(cards, scope, true)).toHaveLength(
        counts[scope],
      );
    }
  });

  it("shuffles into a new array with the same cards, leaving input intact", () => {
    const before = cards.map((c) => c.id);
    const shuffled = kit.shuffleCards(cards);
    expect(shuffled).not.toBe(cards);
    expect([...shuffled.map((c) => c.id)].sort()).toEqual([...before].sort());
    expect(cards.map((c) => c.id)).toEqual(before);
  });

  it("only produces upright or reversed orientations", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) seen.add(kit.getRandomOrientation());
    expect([...seen].sort()).toEqual(["reversed", "upright"]);
  });
});

describe("card images", () => {
  it("maps every card to a file shipped in the images package", () => {
    expect(
      checkImages(cards, images.getImagePath, (f) =>
        existsSync(join(imagesDir, f)),
      ),
    ).toEqual([]);
  });

  it("serves every card image from the app's public folder", () => {
    // public/images/rider-waite is filled by the postinstall copy script.
    expect(
      checkImages(cards, images.getImagePath, (f) =>
        existsSync(join(publicImagesDir, f)),
      ),
    ).toEqual([]);
    for (const card of cards) {
      expect(getCardImageUrl(card.id)).toBe(
        `/${CARD_IMAGE_DIR}/${images.getImagePath(card.id)}`,
      );
    }
  });

  it("has the aspect ratio the app lays cards out with", () => {
    const [w, h] = CARD_ASPECT_RATIO.split("/").map((n) => Number(n.trim()));
    const png = readFileSync(join(imagesDir, images.getImagePath("the-fool")!));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([w, h]);
  });
});

describe("the contract checks catch broken releases", () => {
  it("fails when a card is missing", () => {
    expect(checkDeck(cards.slice(1))).not.toEqual([]);
  });

  it("fails when a translation is missing", () => {
    const [first, ...rest] = cards;
    const broken = { ...first, name: { ...first.name, zh: "" } };
    expect(checkLocalisation([broken, ...rest])).not.toEqual([]);
  });

  it("fails when an image is missing", () => {
    const missing = images.getImagePath(cards[0].id);
    expect(
      checkImages(
        cards,
        images.getImagePath,
        (f) => f !== missing && existsSync(join(imagesDir, f)),
      ),
    ).not.toEqual([]);
    expect(
      checkImages(
        cards,
        () => undefined,
        () => true,
      ),
    ).not.toEqual([]);
  });

  it("rejects package versions outside the app's range", () => {
    expect(satisfiesCaret("0.3.1", "^0.3.0")).toBe(true);
    expect(satisfiesCaret("0.4.0", "^0.3.0")).toBe(false);
    expect(satisfiesCaret("0.2.9", "^0.3.0")).toBe(false);
  });
});
