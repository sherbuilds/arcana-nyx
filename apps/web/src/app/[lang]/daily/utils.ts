import type { CardOrientation } from "@cometpisces/tarot-kit";

/** Tab index used by CardDetailsDialog: 0 = upright, 1 = reversed. */
export function getOrientationTab(orientation: CardOrientation): 0 | 1 {
  return orientation === "reversed" ? 1 : 0;
}

/** A chosen, unconfirmed card and the local day it was chosen on. */
export interface PendingSelection {
  cardId: string;
  day: string;
}

/**
 * The selection that is still valid: only while today has no draw, on the
 * day it was made, and for a card in the current deck (shuffling or a new
 * scope replaces the deck). Otherwise null.
 */
export function activeSelectionId(
  selection: PendingSelection | null,
  state: { today: string; todayRecord: unknown } | null,
  deck: readonly { id: string }[],
): string | null {
  if (!selection || !state || state.todayRecord) {
    return null;
  }
  if (selection.day !== state.today) {
    return null;
  }
  return deck.some((card) => card.id === selection.cardId)
    ? selection.cardId
    : null;
}
