import type { CardOrientation } from "@cometpisces/tarot-kit";

/** Tab index used by CardDetailsDialog: 0 = upright, 1 = reversed. */
export function getOrientationTab(orientation: CardOrientation): 0 | 1 {
  return orientation === "reversed" ? 1 : 0;
}
