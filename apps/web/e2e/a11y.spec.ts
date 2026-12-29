import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"];

async function expectNoSeriousViolations(page: Page, state: string) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const serious = results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0]?.target}`);
  expect(serious, `axe serious/critical violations in "${state}"`).toEqual([]);
}

const REVEAL = { en: "Reveal my card", zh: "揭示我的牌" } as const;

async function openDailyDialog(page: Page, lang: keyof typeof REVEAL) {
  await page.goto(`/${lang}/daily`);
  await page.locator("main button:has(img)").first().click();
  await page.getByRole("button", { name: REVEAL[lang] }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  return dialog;
}

for (const lang of ["en", "zh"] as const) {
  test.describe(`${lang}: axe`, () => {
    test("home, daily deck and library grid", async ({ page }) => {
      for (const path of ["", "/daily", "/cards"]) {
        await page.goto(`/${lang}${path}`);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expectNoSeriousViolations(page, `${lang}${path}`);
      }
    });

    test("daily deck with a chosen card", async ({ page }) => {
      await page.goto(`/${lang}/daily`);
      await page.getByRole("radio").nth(4).click();
      await expect(page.getByRole("radio", { checked: true })).toHaveCount(1);
      await expectNoSeriousViolations(page, `${lang} daily selection`);
    });

    test("daily dialog, every section, and after the draw", async ({
      page,
    }) => {
      const dialog = await openDailyDialog(page, lang);
      const sections = dialog.getByRole("tablist").last().getByRole("tab");
      for (let i = 0; i < 3; i += 1) {
        await sections.nth(i).click();
        await expectNoSeriousViolations(page, `daily dialog section ${i}`);
      }
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expectNoSeriousViolations(page, "daily after draw");
    });

    test("library dialog", async ({ page }) => {
      await page.goto(`/${lang}/cards`);
      await page.locator("main button:has(img)").first().click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expectNoSeriousViolations(page, "library dialog");
    });
  });
}

test.describe("dialog semantics (en)", () => {
  test("the dialog is named after the card (UX-01)", async ({ page }) => {
    const dialog = await openDailyDialog(page, "en");
    const name = await dialog.getAttribute("aria-labelledby");
    expect(name).toBeTruthy();
    const heading = page.locator(`[id="${name}"]`);
    await expect(heading).toHaveCount(1);
    const cardName = (await heading.textContent())?.trim();
    expect(cardName).toBeTruthy();
    await expect(page.getByRole("dialog", { name: cardName })).toBeVisible();

    // The name survives switching sections.
    await dialog.getByRole("tablist").last().getByRole("tab").nth(1).click();
    await expect(page.getByRole("dialog", { name: cardName })).toBeVisible();
  });

  test("every tab controls an existing tabpanel (UX-01)", async ({ page }) => {
    const dialog = await openDailyDialog(page, "en");
    const tabs = dialog.getByRole("tab");
    const count = await tabs.count();
    expect(count).toBe(5);
    for (let i = 0; i < count; i += 1) {
      const tab = tabs.nth(i);
      const controls = await tab.getAttribute("aria-controls");
      expect(controls, `tab ${i} aria-controls`).toBeTruthy();
      if ((await tab.getAttribute("aria-selected")) === "true") {
        const panel = page.locator(`[id="${controls}"]`);
        await expect(panel).toHaveAttribute("role", "tabpanel");
        await expect(panel).toHaveAttribute(
          "aria-labelledby",
          (await tab.getAttribute("id"))!,
        );
      }
    }
  });

  test("the drawn orientation is identified (UX-11)", async ({ page }) => {
    const dialog = await openDailyDialog(page, "en");
    const orientationTabs = dialog
      .getByRole("tablist")
      .first()
      .getByRole("tab");
    const names = await orientationTabs.allInnerTexts();
    const accessible = await Promise.all(
      [0, 1].map((i) =>
        orientationTabs
          .nth(i)
          .evaluate((el) => el.getAttribute("aria-label") ?? el.textContent),
      ),
    );
    expect(accessible.filter((n) => /your draw/i.test(n ?? ""))).toHaveLength(
      1,
    );
    expect(names).toHaveLength(2);
  });

  test("section stays when switching orientation (UX-06)", async ({ page }) => {
    const dialog = await openDailyDialog(page, "en");
    const sections = dialog.getByRole("tablist").last().getByRole("tab");
    await sections.nth(2).click();
    const orientationTabs = dialog
      .getByRole("tablist")
      .first()
      .getByRole("tab");
    const unselected = orientationTabs.and(
      page.locator('[aria-selected="false"]'),
    );
    await unselected.click();
    await expect(sections.nth(2)).toHaveAttribute("aria-selected", "true");
  });

  test("section tab labels contain no emoji names (UX-07)", async ({
    page,
  }) => {
    const dialog = await openDailyDialog(page, "en");
    const sections = dialog.getByRole("tablist").last().getByRole("tab");
    await expect(sections.nth(0)).toHaveAccessibleName("Meaning");
    await expect(sections.nth(1)).toHaveAccessibleName("Aspects");
    await expect(sections.nth(2)).toHaveAccessibleName("Contexts");
  });
});

test.describe("keyboard and focus (en)", () => {
  // Short enough that the dialog content overflows and must scroll.
  test.use({ viewport: { width: 430, height: 600 } });

  test("keyboard-only draw, scroll and close (UX-16, UX-17)", async ({
    page,
  }) => {
    await page.goto("/en/daily");
    const firstCard = page.locator("main button:has(img)").first();
    await expect(firstCard).toBeVisible();
    await firstCard.focus();
    // Enter chooses the card; Tab moves past Clear to "Reveal my card".
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "Reveal my card" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    // The scrollable content is reachable and scrollable by keyboard.
    const panel = dialog.locator('[role="tabpanel"][tabindex="0"]');
    await expect(panel).toHaveCount(1);
    // Wait until the card image has loaded, so the content has its full height.
    await expect
      .poll(() =>
        dialog
          .locator("img")
          .first()
          .evaluate((img) => (img as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
    await expect
      .poll(() => panel.evaluate((el) => el.scrollHeight - el.clientHeight))
      .toBeGreaterThan(0);
    await panel.focus();
    await expect(panel).toBeFocused();
    const before = await panel.evaluate((el) => el.scrollTop);
    await page.keyboard.press("PageDown");
    await expect
      .poll(() => panel.evaluate((el) => el.scrollTop))
      .toBeGreaterThan(before);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(
      page.getByRole("button", { name: "View details" }),
    ).toBeFocused();
  });

  test("focus returns after the dialog reopens on a later visit (UX-16)", async ({
    page,
  }) => {
    await openDailyDialog(page, "en");
    await page.keyboard.press("Escape");
    await page.reload();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: "View details" }),
    ).toBeFocused();
  });

  test("library focus returns to the opened card", async ({ page }) => {
    await page.goto("/en/cards");
    const card = page.locator("main button:has(img)").nth(3);
    await card.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(card).toBeFocused();
  });

  test("scope buttons expose their pressed state (UX-03)", async ({ page }) => {
    await page.goto("/en/daily");
    const full = page.getByRole("button", { name: "Full Deck" });
    const major = page.getByRole("button", { name: "Major Arcana" });
    await expect(full).toHaveAttribute("aria-pressed", "true");
    await expect(major).toHaveAttribute("aria-pressed", "false");
    await major.click();
    await expect(major).toHaveAttribute("aria-pressed", "true");
    await expect(full).toHaveAttribute("aria-pressed", "false");
  });

  test("language labels are marked with their language (UX-15)", async ({
    page,
  }) => {
    await page.goto("/en");
    await expect(page.locator('header [lang="zh-Hant"]')).toHaveText("中文");
    await expect(page.locator('header [lang="en"]')).toHaveText("EN");
    await expect(
      page.getByRole("switch", { name: "Use Chinese" }),
    ).not.toBeChecked();
  });
});
