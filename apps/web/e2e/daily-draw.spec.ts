import { expect, test, type Page } from "@playwright/test";

// Daily Draw reliability (B-AN-04: MW-005…MW-008). Non-destructive: these
// tests only write to the test browser's own localStorage, so they are safe
// to run against production (E2E_BASE_URL).

const STORE_KEY = "arcana-nyx-readings";

const TEXT = {
  en: {
    reveal: "Reveal my card",
    clear: "Clear",
    viewDetails: "View details",
    major: "Major Arcana",
    shuffle: "Shuffle",
    drawnElsewhere: "already drawn in another tab",
    newDay: "A new day has begun",
  },
  zh: {
    reveal: "揭示我的牌",
    clear: "清除",
    viewDetails: "查看詳情",
    major: "大阿卡納",
    shuffle: "洗牌",
    drawnElsewhere: "已在另一個分頁抽出",
    newDay: "新的一天開始了",
  },
} as const;

type StoredRecord = {
  v: number;
  kind: string;
  date: string;
  tz: string;
  confirmedAt: string;
  deckScope: string;
  cardId: string;
  orientation: string;
  migrated?: boolean;
};

const stored = (page: Page) =>
  page.evaluate(
    (key) =>
      JSON.parse(localStorage.getItem(key) ?? "null") as {
        v: number;
        records: StoredRecord[];
      } | null,
    STORE_KEY,
  );

const ui = (page: Page, lang: keyof typeof TEXT) => ({
  cards: page.getByRole("radiogroup").getByRole("radio"),
  checked: page.getByRole("radio", { checked: true }),
  reveal: page.getByRole("button", { name: TEXT[lang].reveal }),
  clear: page.getByRole("button", { name: TEXT[lang].clear, exact: true }),
  dialog: page.getByRole("dialog"),
  status: page.getByRole("status"),
  viewDetails: page.getByRole("button", { name: TEXT[lang].viewDetails }),
});

for (const lang of ["en", "zh"] as const) {
  test.describe(lang, () => {
    test("select, change and clear without consuming the draw", async ({
      page,
    }) => {
      await page.goto(`/${lang}/daily`);
      const { cards, checked, reveal, clear } = ui(page, lang);
      await expect(cards).toHaveCount(78);
      await expect(reveal).toBeDisabled();

      await cards.nth(2).click();
      await expect(cards.nth(2)).toHaveAttribute("aria-checked", "true");
      await expect(reveal).toBeEnabled();
      expect(await stored(page)).toBeNull();

      // A reload before confirming shows the deck again, with nothing chosen.
      await page.reload();
      await expect(cards).toHaveCount(78);
      await expect(checked).toHaveCount(0);
      await expect(page.getByRole("dialog")).toHaveCount(0);

      await cards.nth(0).click();
      await cards.nth(4).click();
      await expect(checked).toHaveCount(1);
      await expect(cards.nth(4)).toHaveAttribute("aria-checked", "true");

      await clear.click();
      await expect(checked).toHaveCount(0);
      await expect(reveal).toBeDisabled();
      // Focus stays in the deck after the Clear button goes away.
      await expect(cards.nth(4)).toBeFocused();

      await cards.nth(1).click();
      await page.getByRole("button", { name: TEXT[lang].shuffle }).click();
      await expect(checked).toHaveCount(0);

      await cards.nth(1).click();
      await page.getByRole("button", { name: TEXT[lang].major }).click();
      await expect(cards).toHaveCount(22);
      await expect(checked).toHaveCount(0);
      expect(await stored(page)).toBeNull();
    });

    test("confirm a card, then restore it after reload", async ({ page }) => {
      await page.goto(`/${lang}/daily`);
      const { cards, reveal, dialog, viewDetails } = ui(page, lang);
      await cards.nth(10).click();
      await reveal.click();
      await expect(dialog).toBeVisible();
      const name = await dialog.getAttribute("aria-labelledby");
      const cardName = await page.locator(`[id="${name}"]`).textContent();

      const store = await stored(page);
      expect(store?.v).toBe(1);
      expect(store?.records).toHaveLength(1);
      const [record] = store!.records;
      expect(record).toMatchObject({
        v: 1,
        kind: "daily",
        tz: "Asia/Singapore",
        deckScope: "full",
      });
      expect(record.orientation).toMatch(/^(upright|reversed)$/);
      expect(Object.keys(record).sort()).toEqual(
        [
          "cardId",
          "confirmedAt",
          "date",
          "deckScope",
          "kind",
          "orientation",
          "tz",
          "v",
        ].sort(),
      );

      await page.keyboard.press("Escape");
      await expect(viewDetails).toBeFocused();
      await page.reload();
      await expect(page.getByRole("dialog", { name: cardName! })).toBeVisible();
      await expect(cards).toHaveCount(0);
    });

    test("another tab's draw replaces a pending selection, without reload", async ({
      context,
    }) => {
      const a = await context.newPage();
      const b = await context.newPage();
      await a.goto(`/${lang}/daily`);
      await b.goto(`/${lang}/daily`);
      await ui(b, lang).cards.nth(3).click();

      await ui(a, lang).cards.nth(7).click();
      await ui(a, lang).reveal.click();
      await expect(ui(a, lang).dialog).toBeVisible();

      const tabB = ui(b, lang);
      await expect(tabB.cards).toHaveCount(0);
      await expect(tabB.status).toContainText(TEXT[lang].drawnElsewhere);
      await expect(tabB.viewDetails).toBeVisible();
      // Shown, not popped open over what the user was doing.
      await expect(tabB.dialog).toHaveCount(0);
      expect((await stored(b))?.records).toHaveLength(1);
    });
  });
}

test.describe("en", () => {
  test("repeated activation creates one record", async ({ page }) => {
    await page.goto("/en/daily");
    const { cards, reveal, dialog } = ui(page, "en");
    await cards.nth(0).click();
    await reveal.dblclick();
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(600);
    expect((await stored(page))?.records).toHaveLength(1);
  });

  test("keyboard only: one tab stop, arrows, then reveal", async ({ page }) => {
    await page.goto("/en/daily");
    const { cards, checked, clear, reveal, dialog } = ui(page, "en");
    await expect(cards).toHaveCount(78);

    await cards.first().focus();
    await expect(cards.first()).toBeFocused();
    await page.keyboard.press("Space");
    await expect(cards.first()).toHaveAttribute("aria-checked", "true");

    await page.keyboard.press("ArrowRight");
    await expect(cards.nth(1)).toBeFocused();
    await expect(cards.nth(1)).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("ArrowDown");
    await expect(cards.nth(7)).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("End");
    await expect(cards.nth(77)).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("Home");
    await expect(cards.nth(0)).toHaveAttribute("aria-checked", "true");
    await expect(checked).toHaveCount(1);
    expect(await stored(page)).toBeNull();

    // The deck is one tab stop: Tab leaves it for the action bar.
    await page.keyboard.press("Tab");
    await expect(clear).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(reveal).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(dialog).toBeVisible();
    expect((await stored(page))?.records).toHaveLength(1);
  });

  for (const withLocks of [true, false]) {
    test(`two tabs confirming at the same moment keep one draw (${withLocks ? "Web Locks" : "no Web Locks"})`, async ({
      context,
    }) => {
      if (!withLocks) {
        await context.addInitScript(() => {
          Object.defineProperty(Navigator.prototype, "locks", {
            get: () => undefined,
          });
        });
      }
      const a = await context.newPage();
      const b = await context.newPage();
      // Clicks both "Reveal" buttons in the same instant, from inside each page,
      // without Playwright's actionability retries. A tab whose deck has
      // already been replaced by the other tab's draw has no button left.
      const clickReveal = (page: Page) =>
        page.evaluate((name) => {
          const button = [...document.querySelectorAll("button")].find(
            (b) => b.textContent === name,
          );
          button?.click();
          return !!button;
        }, TEXT.en.reveal);
      // The card a tab shows, reading it from the details dialog.
      const shownCard = async (page: Page) => {
        const { dialog, viewDetails } = ui(page, "en");
        await expect(dialog.or(viewDetails)).toBeVisible();
        if (!(await dialog.isVisible())) await viewDetails.click();
        const id = await dialog.getAttribute("aria-labelledby");
        return page.locator(`[id="${id}"]`).textContent();
      };
      // Notices live in the page's status region or, under the modal dialog,
      // in the dialog's description.
      const noticeText = (page: Page) =>
        page.evaluate(() =>
          [...document.querySelectorAll("[role=status], [role=dialog]")]
            .map((el) => {
              const id = el.getAttribute("aria-describedby");
              return el.getAttribute("role") === "status"
                ? el.textContent
                : id && document.getElementById(id)?.textContent;
            })
            .join(" "),
        );

      for (let round = 0; round < 3; round += 1) {
        await a.goto("/en/daily");
        await a.evaluate(() => localStorage.clear());
        await a.reload();
        await b.goto("/en/daily");
        await ui(a, "en").cards.nth(round).click();
        await ui(b, "en")
          .cards.nth(round + 20)
          .click();

        const clicked = await Promise.all([clickReveal(a), clickReveal(b)]);
        expect(clicked, `round ${round}`).toContain(true);

        const [cardA, cardB] = [await shownCard(a), await shownCard(b)];
        expect(cardA, `round ${round}: both tabs show one card`).toBe(cardB);
        const records = (await stored(a))?.records ?? [];
        expect(records, `round ${round}`).toHaveLength(1);
        for (const page of [a, b]) {
          await expect(ui(page, "en").cards).toHaveCount(0);
        }
        const notices = [await noticeText(a), await noticeText(b)];
        expect(
          notices.filter((n) => n.includes(TEXT.en.drawnElsewhere)),
          `round ${round}: one tab is told the other drew first`,
        ).toHaveLength(1);
      }
    });
  }

  test("the deck returns at midnight without a reload", async ({ page }) => {
    await page.clock.install({ time: new Date("2026-06-01T23:59:00+08:00") });
    await page.goto("/en/daily");
    const { cards, reveal, viewDetails, status, dialog } = ui(page, "en");
    await cards.nth(5).click();
    await reveal.click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(viewDetails).toBeVisible();

    await page.clock.runFor(65_000);
    await expect(cards).toHaveCount(78);
    await expect(status).toContainText(TEXT.en.newDay);
    await expect(page.getByText("2026-06-01")).toBeVisible();
    expect((await stored(page))?.records[0].date).toBe("2026-06-01");
  });

  test("returning to the app after midnight re-checks the day", async ({
    page,
  }) => {
    await page.clock.install({ time: new Date("2026-06-01T23:58:00+08:00") });
    await page.goto("/en/daily");
    const { cards, reveal, viewDetails, dialog } = ui(page, "en");
    await cards.nth(5).click();
    await reveal.click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(viewDetails).toBeVisible();

    // The laptop lid opens after midnight: the clock jumps, timers have not
    // fired yet, and focus comes back to the page.
    await page.clock.setSystemTime(new Date("2026-06-02T07:30:00+08:00"));
    await expect(viewDetails).toBeVisible();
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect(cards).toHaveCount(78);
  });

  test("a draw saved in the old format is migrated and restored", async ({
    page,
  }) => {
    await page.goto("/en/daily");
    await page.evaluate(() => {
      const key = (d: Date) =>
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const today = key(new Date());
      const yesterday = key(new Date(Date.now() - 86_400_000));
      localStorage.clear();
      localStorage.setItem(
        "arcana-nyx-daily-draw",
        JSON.stringify({
          date: today,
          card: { card: { id: "the-star" }, orientation: "upright" },
        }),
      );
      localStorage.setItem(
        "arcana-nyx-daily-history",
        JSON.stringify([
          {
            date: today,
            cardId: "the-star",
            orientation: "upright",
            deckScope: "major",
          },
          {
            date: yesterday,
            cardId: "the-moon",
            orientation: "reversed",
            deckScope: "full",
          },
        ]),
      );
    });
    await page.reload();

    await expect(page.getByRole("dialog", { name: "The Star" })).toBeVisible();
    const store = await stored(page);
    expect(store?.records.map((r) => [r.cardId, r.migrated])).toEqual([
      ["the-star", true],
      ["the-moon", true],
    ]);
    expect(
      await page.evaluate(() => [
        localStorage.getItem("arcana-nyx-daily-draw"),
        localStorage.getItem("arcana-nyx-daily-history"),
      ]),
    ).toEqual([null, null]);
  });

  test("without Web Locks, the draw still works and is kept", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, "locks", {
        get: () => undefined,
      });
    });
    await page.goto("/en/daily");
    expect(await page.evaluate(() => navigator.locks)).toBeUndefined();
    const { cards, reveal, dialog } = ui(page, "en");
    await cards.nth(9).click();
    await reveal.click();
    await expect(dialog).toBeVisible();
    expect((await stored(page))?.records).toHaveLength(1);
  });

  test("without storage, the draw is shown and the user is told", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get: () => {
          throw new DOMException("blocked", "SecurityError");
        },
      });
    });
    await page.goto("/en/daily");
    const { cards, reveal, dialog, status } = ui(page, "en");
    await expect(status).toContainText("can’t be saved");
    await cards.nth(9).click();
    await reveal.click();
    await expect(dialog).toBeVisible();
  });
});
