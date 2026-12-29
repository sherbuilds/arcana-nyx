import { getImagePath } from "@cometpisces/tarot-kit-images";
import { CARD_IMAGE_DIR } from "./card-image-dir.mjs";

export const CARD_BACK_IMAGE = "/images/arcananyx-tarotlight.png";

/** Width / height of the Rider-Waite card images (300 × 527 px). */
export const CARD_ASPECT_RATIO = "300 / 527";

/** Public URL for a card's face image, or the card back if it has no image. */
export function getCardImageUrl(cardId: string): string {
  const file = getImagePath(cardId);
  return file ? `/${CARD_IMAGE_DIR}/${file}` : CARD_BACK_IMAGE;
}

/** Shared keyboard focus ring for clickable cards. */
export const cardFocusRing = {
  outline: "2px solid #F2D38B",
  outlineOffset: 3,
} as const;
