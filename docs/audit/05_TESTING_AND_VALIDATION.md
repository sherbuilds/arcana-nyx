# 05: Testing and Validation

## Environment

- macOS (Darwin 25.6.0), Node **v24.13.0** locally (CI uses Node 22), pnpm 10.7.0
- Commit `8d0076c`, clean working tree before and after (only gitignored build output changed)

## Commands executed

| #   | Command                                                             | Result                                                                                                                                                                                                                                      | Notes                                                       |
| --- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 1   | `pnpm format:check`                                                 | **Pass**: "All matched files use Prettier code style!"                                                                                                                                                                                      |                                                             |
| 2   | `pnpm lint` (`eslint --max-warnings=0` in `apps/web`)               | **Pass**: no output, no warnings                                                                                                                                                                                                            |                                                             |
| 3   | `pnpm typecheck` (`tsc --noEmit`)                                   | **Pass**: no errors                                                                                                                                                                                                                         |                                                             |
| 4   | `pnpm test` (`vitest run`)                                          | **Pass**: 3 files, **20/20 tests**, 784 ms                                                                                                                                                                                                  |                                                             |
| 5   | `pnpm build`                                                        | **Pass**: copied 78 images, compiled in 3.8 s, 8 static pages (`/en`, `/zh` × home, cards, daily, plus `_not-found`), proxy registered                                                                                                      | Writes gitignored `.next/` and `public/images/rider-waite/` |
| 6   | `pnpm audit --prod`                                                 | **54 vulnerabilities** (5 critical, 23 high, 22 moderate, 4 low); 38 in `next`                                                                                                                                                              | See SEC-01                                                  |
| 7   | `pnpm audit` (all)                                                  | 76 vulnerabilities (6 critical, 39 high, 27 moderate, 4 low)                                                                                                                                                                                |                                                             |
| 8   | `pnpm -r outdated`                                                  | next 16.2.4 → 16.5.3; MUI 9.0.1 → 9.6.0; react 19.2.4 → 19.3.1; TypeScript 5.9 → 7.1 (major); ESLint 9 → 10 (major); `@types/node` 20 → 26                                                                                                  |                                                             |
| 9   | `npm view @cometpisces/tarot-kit[-images] versions`                 | 0.1.0–0.3.0 / 0.1.0, 0.2.0, 0.2.1                                                                                                                                                                                                           | Installed = latest                                          |
| 10  | Node script: dataset validation against installed `tarot-kit` 0.3.0 | **0 structural issues**; 33 EN/ZH segment-count mismatches                                                                                                                                                                                  | Scripts kept in the session scratchpad, not in the repo     |
| 11  | Node script: shuffle and draw properties (200,000 runs)             | χ² 50.4 (no bias); reversed 0.5021; no input mutation; scope sizes 22/56; `drawCardsFrom(-1)` → 77 (**bug**)                                                                                                                                |                                                             |
| 12  | `next start -p 3157` + curl                                         | Redirects correct; `/en/cards/the-fool`, `/favicon.ico`, `/robots.txt`, `/manifest.webmanifest` → 404; no security headers; `X-Powered-By` present; optimiser 329 KB PNG → 25.8 KB WebP; remote image URL → 400                             | Server stopped afterwards                                   |
| 13  | Chrome (production build)                                           | Daily page 2,028 px; drew one card (dialog opened, saved to `localStorage`, restored on `/zh/daily`); dialog `aria-labelledby` target missing; no tabpanels; scope buttons have no `aria-pressed`; Library 15,439 px; **no console errors** | Test draw removed from `localStorage`; tab closed           |
| 14  | Bundle measurement (gzip of referenced chunks)                      | 403 / 426 / 426 KB per route; card data chunk 152 KB gzip                                                                                                                                                                                   |                                                             |

I did not run `pnpm check` as a single command; its five steps were run
individually (1–5) with identical results. I did not run the `tarot-kit`
repository's tests or Python validator.

## Existing test coverage

| File                                  | What it covers                                                                                                                                        | Tests        |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `apps/web/test/storage.test.ts`       | Local-date key; save/restore; previous-day expiry; clear; corrupt JSON; throwing `setItem`; one record per day; malformed record filtering; cap of 30 | 9            |
| `apps/web/test/proxy.test.ts`         | Prefixed passthrough; default `en`; `?lang=` mapping; cookie beats Accept-Language; Accept-Language fallback                                          | 5            |
| `apps/web/test/i18n.test.ts`          | Language guards and prefix helpers; orientation→tab; dictionary key parity; no empty strings; no Simplified characters                                | 6            |
| `tarot-kit/test/*` (other repository) | Deck composition, shuffling, drawing, meanings, image files                                                                                           | not run here |

There is no coverage tool configured. Estimated by inspection: about 95% of
`lib/storage.ts`, `lib/i18n.ts` and `proxy.ts`; **0% of React components** (all
14 `.tsx` files).

## Failed tests

None.

## Untested functionality (critical journeys and edge cases)

| Area                  | Gap                                                                                                    | Risk                    |
| --------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------- |
| Daily flow            | Pick card → orientation → save → dialog → summary → history (no component or E2E test)                 | High: the core feature  |
| Daily lock edge cases | Midnight rollover with the page open; two tabs drawing (DAT-02)                                        | Medium                  |
| Restoration           | Stored record with an unknown `cardId` or bad orientation (DAT-01)                                     | Medium                  |
| Scope and shuffle UI  | Scope change resets the deck to the correct size; Shuffle keeps the same set                           | Medium                  |
| Dialog                | Orientation tabs, section tabs, swipe threshold, close or Escape, focus return                         | Medium                  |
| Language switch       | Cookie set; same path in the other language; dialog state                                              | Medium                  |
| Accessibility         | Automated axe checks; keyboard-only draw                                                               | Medium                  |
| Package compatibility | The app has no test asserting the installed `tarot-kit` still has 78 cards with images (upgrade guard) | Medium                  |
| Responsive            | 320/375/430 px screenshots; safe-area                                                                  | Low–Medium              |
| Error recovery        | Error boundary (none exists)                                                                           | Low                     |
| Package edge cases    | `drawCardsFrom` with negative or fractional counts (DOM-01)                                            | Low (unused)            |
| Future: deck state    | Draw without replacement; set aside and shuffle remaining; no duplicates across clarifiers             | High once spreads exist |

## Recommended test cases

**Unit (Vitest, Node)**

1. `loadDailyDraw` rejects an invalid orientation or unknown card ID and returns null.
2. `loadDailyHistory` drops records with an invalid `deckScope`.
3. Storage `migrate()` from v0 (current shape) to v1, once DAT-01 lands.
4. A package contract test: `getAllCards().length === 78`, 22 major, 4 × 14 minor, `hasImage(id)` for all, `getCardById` round-trip.
5. Deck-state module (DOM-02): after drawing k cards, `remaining.length === n−k`; no ID in both `drawn` and `remaining`; `shuffleRemaining` never moves drawn cards; drawing from an empty deck throws; property test over random draw sequences.
6. Shuffle statistics (already in the package): keep one, plus a seeded-RNG injection point so it can be tested deterministically.

**Component (Vitest + jsdom + Testing Library)** 7. `DailyView`: with empty storage it renders 78 buttons; clicking one saves a record and opens a dialog named with the card name. 8. `DailyView`: with stored today, no deck and the summary is shown. 9. `CardDetailsDialog`: has an accessible name; tabs control tabpanels; orientation switch keeps the section. 10. `DeckScopeSelector`: `aria-pressed` reflects the selection; Major shows 22.

**End-to-end (Playwright, against `next start`)** 11. `/` → redirect by Accept-Language `zh-TW` → `/zh`. 12. Draw journey at a 375×812 viewport with touch emulation; reload → restored; language switch → still restored. 13. Fake clock: draw at 23:59, advance to 00:01, focus → the deck is available again (after DAT-02). 14. Two pages in one context: draw in one, then the other cannot draw (after DAT-02). 15. `@axe-core/playwright` on `/en`, `/en/daily` (with the dialog open) and `/en/cards`: zero serious violations. 16. Visual snapshots at 320, 375 and 430 px for the deck, dialog and library.

## Testing strategy (proportionate)

- **Keep** fast Node unit tests for pure logic (storage, i18n, proxy, deck state).
- **Add** about 6–8 component tests for the three interactive surfaces. Use the jsdom environment for `test/components/**` only.
- **Add** one small Playwright suite (5–6 specs) running in CI after `build`, including axe. That covers the real risk (the core journey and accessibility) without a heavy pyramid.
- **Add** `vitest --coverage` reporting (no gate at first). Gate on the pure-logic modules (≥90%) later.
- **Package:** keep the domain tests in `tarot-kit`. Add a contract test here so an upgrade that breaks assumptions fails CI in the app.
- **CI:** run `pnpm audit --prod --audit-level=high` as a non-blocking job until SEC-01 is fixed, then make it blocking.

## Verification limitations

- Mobile viewport and touch were not exercised (window could not be resized below 606 px).
- Midnight and multi-tab behaviour come from code analysis and were not reproduced.
- No Lighthouse, Web Vitals, axe or screen-reader run.
- I did not run the `tarot-kit` repository's tests or validator.
- Advisory exploitability for SEC-01 was not assessed case by case.
