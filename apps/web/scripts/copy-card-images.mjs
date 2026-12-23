// Copies the card images from @cometpisces/tarot-kit-images into
// public/images/rider-waite so Next can serve them. The copy is not committed
// (see .gitignore); the package is the single source of the images.
import { cpSync, existsSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const appRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const packageRoot = dirname(
  require.resolve("@cometpisces/tarot-kit-images/package.json", {
    paths: [appRoot],
  }),
);
const source = join(packageRoot, "images");
const target = join(appRoot, "public", "images", "rider-waite");

if (!existsSync(source)) {
  console.error(`Card images not found at ${source}`);
  process.exit(1);
}

cpSync(source, target, { recursive: true });
console.log(
  `Copied ${readdirSync(source).length} card images to public/images/rider-waite`,
);
