import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { getImagePath } from "@cometpisces/tarot-kit-images";
import { cards } from "../data/cards.js";

const exportedCards = cards.map((card) => {
  const file = getImagePath(card.id);
  if (!file) {
    throw new Error(
      `No image for card "${card.id}" in @cometpisces/tarot-kit-images`,
    );
  }
  return { ...card, image: { url: `/images/rider-waite/${file}` } };
});

const outputPath = resolve(
  fileURLToPath(new URL("../../../../", import.meta.url)),
  "tools/python/cards.generated.json",
);

writeFileSync(outputPath, JSON.stringify(exportedCards, null, 2), "utf-8");

console.log(`Exported ${exportedCards.length} cards to ${outputPath}`);
