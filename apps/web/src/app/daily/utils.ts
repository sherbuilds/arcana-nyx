import type { DrawnCard } from "@cometpisces/tarot-kit";

export function getRandomOrientation(): DrawnCard["orientation"] {
  return Math.random() < 0.5 ? "upright" : "reversed";
}

/** Tab index used by CardDetailsDialog: 0 = upright, 1 = reversed. */
export function getOrientationTab(
  orientation: DrawnCard["orientation"],
): 0 | 1 {
  return orientation === "reversed" ? 1 : 0;
}
