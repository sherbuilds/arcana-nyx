// Copies the card images from @cometpisces/tarot-kit-images into
// public/images/rider-waite so Next can serve them. The copy is not committed
// (see .gitignore); the package is the single source of the images, so the
// folder is replaced on each run and files the package dropped are removed.
import { cpSync, existsSync, readdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CARD_IMAGE_DIR } from "../src/lib/card-image-dir.mjs";

const require = createRequire(import.meta.url);
const appRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const packageRoot = dirname(
  require.resolve("@cometpisces/tarot-kit-images/package.json", {
    paths: [appRoot],
  }),
);
const source = join(packageRoot, "images");
const target = join(appRoot, "public", ...CARD_IMAGE_DIR.split("/"));

if (!existsSync(source)) {
  console.error(`Card images not found at ${source}`);
  process.exit(1);
}

rmSync(target, { recursive: true, force: true });
cpSync(source, target, { recursive: true });
console.log(
  `Copied ${readdirSync(source).length} card images to public/${CARD_IMAGE_DIR}`,
);
