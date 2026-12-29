import { expect, test, type Page } from "@playwright/test";

// Non-destructive: these tests only read pages and write to the test
// browser's own localStorage, so they are safe to run against production
// (E2E_BASE_URL).

const languages = [
  {
    lang: "en",
    htmlLang: "en",
    viewDetails: "View details",
    reveal: "Reveal my card",
    firstCard: "The Fool",
    firstMinorCard: "Ace of Wands",
  },
  {
    lang: "zh",
    htmlLang: "zh-Hant",
    viewDetails: "查看詳情",
    reveal: "揭示我的牌",
    firstCard: "愚者",
    firstMinorCard: "權杖一",
  },
] as const;

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

async function expectImagesLoaded(page: Page, selector: string) {
  const images = page.locator(selector);
  await expect(images.first()).toBeVisible();
  await expect
    .poll(() =>
      images.evaluateAll((nodes) =>
        nodes
          .filter((node) => (node as HTMLImageElement).loading !== "lazy")
          .every(
            (node) =>
              (node as HTMLImageElement).complete &&
              (node as HTMLImageElement).naturalWidth > 0,
          ),
      ),
    )
    .toBe(true);
}

test("root redirects to a language", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/(en|zh)$/);
});

test("unknown routes show the not-found page", async ({ page }) => {
  const response = await page.goto("/en/does-not-exist");
  expect(response?.status()).toBe(404);
});

for (const {
  lang,
  htmlLang,
  viewDetails,
  reveal,
  firstCard,
  firstMinorCard,
} of languages) {
  test.describe(lang, () => {
    test("home and navigation", async ({ page }) => {
      const errors = collectErrors(page);
      await page.goto(`/${lang}`);
      await expect(page.locator("html")).toHaveAttribute("lang", htmlLang);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      for (const path of ["daily", "cards"]) {
        await page.goto(`/${lang}/${path}`);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      }
      expect(errors).toEqual([]);
    });

    test("daily draw: draw, view, restore", async ({ page }) => {
      const errors = collectErrors(page);
      await page.goto(`/${lang}/daily`);
      const deck = page.locator("main button:has(img)");
      await expect(deck).toHaveCount(78);

      await deck.first().click();
      await page.getByRole("button", { name: reveal }).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expectImagesLoaded(page, "[role=dialog] img");

      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(
        page.getByRole("button", { name: viewDetails }),
      ).toBeVisible();

      await page.reload();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(deck).toHaveCount(0);
      expect(errors).toEqual([]);
    });

    test("card library: images and details", async ({ page }) => {
      const errors = collectErrors(page);
      await page.goto(`/${lang}/cards`);
      const cards = page.locator("main button:has(img)");
      await expect(cards).toHaveCount(78);
      await expectImagesLoaded(page, "main button img");
      // "All" follows the filter chip order: Major Arcana, then Wands first.
      await expect(cards.first()).toContainText(firstCard);
      await expect(cards.nth(22)).toContainText(firstMinorCard);

      await cards.first().click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expectImagesLoaded(page, "[role=dialog] img");
      expect(errors).toEqual([]);
    });
  });
}
