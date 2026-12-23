import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { getImagePath } from "@cometpisces/tarot-kit-images";
import { getAllCards } from "../src/index.js";

const imagesDir = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../tarot-kit-images/images",
);

describe("card images", () => {
  it("has an image file for every card", () => {
    const missing = getAllCards().filter((card) => {
      const file = getImagePath(card.id);
      return !file || !existsSync(join(imagesDir, file));
    });
    expect(missing.map((card) => card.id)).toEqual([]);
  });
});
