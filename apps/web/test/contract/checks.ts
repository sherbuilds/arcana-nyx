// Checks for the parts of @cometpisces/tarot-kit and tarot-kit-images that
// Arcana Nyx relies on. Each returns a list of problems (empty = contract
// holds), so the same checks run against the installed packages and against
// deliberately broken fixtures.
import type { TarotCard } from "@cometpisces/tarot-kit";

export const CARD_COUNT = 78;
export const MAJOR_COUNT = 22;
export const SUITS = ["wands", "cups", "swords", "pentacles"] as const;
export const LANGUAGES = ["en", "zh"] as const;
export const ORIENTATIONS = ["upright", "reversed"] as const;
/** Keys the card dialog renders (see glossary `details.aspects` / `contexts`). */
export const ASPECT_KEYS = [
  "currentSituation",
  "innerState",
  "rootCause",
  "development",
  "advice",
] as const;
export const CONTEXT_KEYS = [
  "love",
  "work",
  "interpersonal",
  "others",
] as const;

const nonEmpty = (value: unknown) =>
  typeof value === "string" && value.trim().length > 0;

/** Dataset shape, counts and ids. */
export function checkDeck(cards: readonly TarotCard[]): string[] {
  const problems: string[] = [];
  if (cards.length !== CARD_COUNT) {
    problems.push(`expected ${CARD_COUNT} cards, found ${cards.length}`);
  }
  const majors = cards.filter((c) => c.arcana === "major");
  if (majors.length !== MAJOR_COUNT) {
    problems.push(
      `expected ${MAJOR_COUNT} major arcana, found ${majors.length}`,
    );
  }
  for (const suit of SUITS) {
    const count = cards.filter((c) => c.suit === suit).length;
    if (count !== 14) problems.push(`expected 14 ${suit}, found ${count}`);
  }
  const ids = cards.map((c) => c.id);
  const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (duplicates.length)
    problems.push(`duplicate ids: ${duplicates.join(", ")}`);
  for (const id of ids) {
    // Ids appear in URLs, storage and image lookups: lower-case slugs only.
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))
      problems.push(`id is not a slug: ${id}`);
  }
  return problems;
}

/** Every text the app renders exists in both languages. */
export function checkLocalisation(cards: readonly TarotCard[]): string[] {
  const problems: string[] = [];
  for (const card of cards) {
    for (const lang of LANGUAGES) {
      for (const field of ["name", "description", "coreKeyword"] as const) {
        if (!nonEmpty(card[field]?.[lang]))
          problems.push(`${card.id}: ${field}.${lang} missing`);
      }
      for (const orientation of ORIENTATIONS) {
        if (!nonEmpty(card.meaning?.[orientation]?.[lang])) {
          problems.push(`${card.id}: meaning.${orientation}.${lang} missing`);
        }
        for (const key of ASPECT_KEYS) {
          if (!nonEmpty(card.readingAspects?.[key]?.[orientation]?.[lang])) {
            problems.push(
              `${card.id}: readingAspects.${key}.${orientation}.${lang} missing`,
            );
          }
        }
        for (const key of CONTEXT_KEYS) {
          if (
            !nonEmpty(card.contextualMeanings?.[key]?.[orientation]?.[lang])
          ) {
            problems.push(
              `${card.id}: contextualMeanings.${key}.${orientation}.${lang} missing`,
            );
          }
        }
      }
    }
  }
  return problems;
}

/** Every card id maps to an image file that exists. */
export function checkImages(
  cards: readonly TarotCard[],
  getImagePath: (id: string) => string | undefined,
  fileExists: (file: string) => boolean,
): string[] {
  const problems: string[] = [];
  for (const card of cards) {
    const file = getImagePath(card.id);
    if (!file) problems.push(`${card.id}: no image mapping`);
    else if (!fileExists(file))
      problems.push(`${card.id}: image file ${file} missing`);
  }
  return problems;
}

/** `^x.y.z` satisfied by `version` (enough for this app's caret ranges). */
export function satisfiesCaret(version: string, range: string): boolean {
  const m = /^\^(\d+)\.(\d+)\.(\d+)$/.exec(range);
  const v = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!m || !v) return false;
  const [rMaj, rMin, rPat] = m.slice(1).map(Number);
  const [vMaj, vMin, vPat] = v.slice(1).map(Number);
  if (rMaj > 0)
    return vMaj === rMaj && (vMin > rMin || (vMin === rMin && vPat >= rPat));
  if (rMin > 0) return vMaj === 0 && vMin === rMin && vPat >= rPat;
  return vMaj === 0 && vMin === 0 && vPat === rPat;
}
