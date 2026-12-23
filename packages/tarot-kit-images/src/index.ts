/**
 * Image filename mappings for Rider-Waite tarot cards
 * Maps card IDs to their corresponding image filenames
 */
export const imageMap: Record<string, string> = {
  // Major Arcana
  "the-fool": "00-TheFool.png",
  "the-magician": "01-TheMagician.png",
  "the-high-priestess": "02-TheHighPriestess.png",
  "the-empress": "03-TheEmpress.png",
  "the-emperor": "04-TheEmperor.png",
  "the-hierophant": "05-TheHierophant.png",
  "the-lovers": "06-TheLovers.png",
  "the-chariot": "07-TheChariot.png",
  strength: "08-Strength.png",
  "the-hermit": "09-TheHermit.png",
  "wheel-of-fortune": "10-WheelOfFortune.png",
  justice: "11-Justice.png",
  "the-hanged-man": "12-TheHangedMan.png",
  death: "13-Death.png",
  temperance: "14-Temperance.png",
  "the-devil": "15-TheDevil.png",
  "the-tower": "16-TheTower.png",
  "the-star": "17-TheStar.png",
  "the-moon": "18-TheMoon.png",
  "the-sun": "19-TheSun.png",
  judgement: "20-Judgement.png",
  "the-world": "21-TheWorld.png",

  // Cups
  "ace-of-cups": "Cups01.png",
  "two-of-cups": "Cups02.png",
  "three-of-cups": "Cups03.png",
  "four-of-cups": "Cups04.png",
  "five-of-cups": "Cups05.png",
  "six-of-cups": "Cups06.png",
  "seven-of-cups": "Cups07.png",
  "eight-of-cups": "Cups08.png",
  "nine-of-cups": "Cups09.png",
  "ten-of-cups": "Cups10.png",
  "page-of-cups": "Cups11.png",
  "knight-of-cups": "Cups12.png",
  "queen-of-cups": "Cups13.png",
  "king-of-cups": "Cups14.png",

  // Pentacles
  "ace-of-pentacles": "Pentacles01.png",
  "two-of-pentacles": "Pentacles02.png",
  "three-of-pentacles": "Pentacles03.png",
  "four-of-pentacles": "Pentacles04.png",
  "five-of-pentacles": "Pentacles05.png",
  "six-of-pentacles": "Pentacles06.png",
  "seven-of-pentacles": "Pentacles07.png",
  "eight-of-pentacles": "Pentacles08.png",
  "nine-of-pentacles": "Pentacles09.png",
  "ten-of-pentacles": "Pentacles10.png",
  "page-of-pentacles": "Pentacles11.png",
  "knight-of-pentacles": "Pentacles12.png",
  "queen-of-pentacles": "Pentacles13.png",
  "king-of-pentacles": "Pentacles14.png",

  // Swords
  "ace-of-swords": "Swords01.png",
  "two-of-swords": "Swords02.png",
  "three-of-swords": "Swords03.png",
  "four-of-swords": "Swords04.png",
  "five-of-swords": "Swords05.png",
  "six-of-swords": "Swords06.png",
  "seven-of-swords": "Swords07.png",
  "eight-of-swords": "Swords08.png",
  "nine-of-swords": "Swords09.png",
  "ten-of-swords": "Swords10.png",
  "page-of-swords": "Swords11.png",
  "knight-of-swords": "Swords12.png",
  "queen-of-swords": "Swords13.png",
  "king-of-swords": "Swords14.png",

  // Wands
  "ace-of-wands": "Wands01.png",
  "two-of-wands": "Wands02.png",
  "three-of-wands": "Wands03.png",
  "four-of-wands": "Wands04.png",
  "five-of-wands": "Wands05.png",
  "six-of-wands": "Wands06.png",
  "seven-of-wands": "Wands07.png",
  "eight-of-wands": "Wands08.png",
  "nine-of-wands": "Wands09.png",
  "ten-of-wands": "Wands10.png",
  "page-of-wands": "Wands11.png",
  "knight-of-wands": "Wands12.png",
  "queen-of-wands": "Wands13.png",
  "king-of-wands": "Wands14.png",
};

/**
 * Get the image filename for a card by its ID
 * @param cardId - The card ID from @cometpisces/tarot-kit
 * @returns The image filename, or undefined if not found
 */
export function getImagePath(cardId: string): string | undefined {
  return imageMap[cardId];
}

/**
 * Get all available image filenames
 * @returns Array of all image filenames
 */
export function getAllImagePaths(): string[] {
  return Object.values(imageMap);
}

/**
 * Check if an image exists for a given card ID
 * @param cardId - The card ID to check
 * @returns True if an image exists for this card
 */
export function hasImage(cardId: string): boolean {
  return cardId in imageMap;
}
