# 03: Technical Audit

Finding IDs refer to `07_FINDINGS_REGISTER.md`. "Verified" means I observed
it by running something. "Analysis" means it comes from reading the code only.

## Maturity scorecard (technical areas)

| Area                     | Score | Evidence                                                                                                                                 |
| ------------------------ | ----- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture             | 3     | Clean module split. Every view is a client component, so the full dataset is in each route bundle (ARC-01)                               |
| Code quality             | 4     | Lint passes with 0 warnings; small focused files (largest 192 lines); no dead code; some duplication (ARC-02)                            |
| Type safety              | 4     | `strict: true`, typecheck passes, typed dictionary; `JSON.parse` result cast without full validation (DAT-01)                            |
| Tarot domain logic       | 3     | Correct unbiased shuffle and scope filtering; no deck-state model for multi-card draws (DOM-02); package edge-case bug (DOM-01)          |
| Data integrity           | 3     | Dataset structurally valid; persisted records unversioned and only partly validated (DAT-01); cross-tab and midnight edge cases (DAT-02) |
| npm package architecture | 3     | Clean split, published types; no tags, changelog or release automation; 22 MB of unoptimised PNGs (PKG-01, PKG-03)                       |
| Dependencies             | 2     | `next` 16.2.4 has 5 critical advisories (SEC-01); no update automation (OPS-02)                                                          |
| Security                 | 2     | Small attack surface (static, no backend), but vulnerable framework and no security headers (SEC-01, SEC-02)                             |
| Performance              | 3     | Static pages, optimised images, lazy images; about 400 KB gzip JS per route, 152 KB of it card data (ARC-01)                             |
| Technical debt           | 4     | Low; the main debt is stale documentation (DOC-01)                                                                                       |

---

## A. Architecture

**Current design.** One Next.js app, App Router, all routes under `[lang]` and
statically generated (`generateStaticParams`, `dynamicParams = false`). Each
`page.tsx` is a thin server component that validates `lang` and renders a
`"use client"` view. There is no server data fetching, no API routes and no backend.

**What's good**

- It is proportionate: no state library, no unnecessary abstraction layers.
- All UI text lives in one typed dictionary (`src/lib/glossary.ts`) and parity is tested.
- `localStorage` access is behind one module (`src/lib/storage.ts`).
- The image path is isolated in `src/lib/cardImages.ts`.

**ARC-01: the client bundle carries the whole dataset on every route (Medium).** Verified.

- `HomeView.tsx:4,16-18` imports `getAllCards()` into a client component only to count cards.
- `CardsView`, `DailyView` and `DailyHistoryPanel` are client components that import the dataset.
- Build output: the chunk containing the card data is 384,308 B raw / **152,388 B gzip**. It appears twice (`0-v6vvo7ec-44.js` for `/daily`, `0eqj_vqms~dvf.js` for `/` and `/cards`). Total first-load JS (gzip) per route: `/en` 402,872 B, `/en/daily` 426,312 B, `/en/cards` 426,142 B.
- Both languages are shipped even though only one is shown.
- **Recommendation:** compute counts on the server (or hard-code 78/22/56 from the package). Render the library grid from a server component, passing only `id`, `name[lang]`, `arcana` and `suit`. Fetch full card details only when the dialog opens: dynamic import, or one JSON file per card/language served statically. Expected saving: about 100–150 KB gzip on Home and Library. Keep it simple; React Server Components already provide this without new infrastructure.

**ARC-02: duplication and hard-coded design values (Low).** Analysis.

- `ReadingAspectSection.tsx` and `ContextualMeaningSection.tsx` are about 90% identical: heading, divided list, chips split on `/`. They can be one `MeaningChipsSection` with a key list and labels.
- Colours are repeated inline outside the theme: suit colours (`CardsView.tsx:29-50`), orientation colours (`OrientationChip.tsx:18-26`), focus ring `#F2D38B` (`cardImages.ts:15-18`), gradient dividers duplicated in `AppNavbar.tsx:51-53` and `BottomNav.tsx:57-59`, and `#090B14` in `layout.tsx`, `global-not-found.tsx` and the theme. Move them to theme tokens (see 04 §Design system).
- The card filter in `CardsView.tsx:61-65` duplicates `getCardsByScope` logic in the package, which has no suit filter.

**ARC-03: manifest hygiene (Low).** Verified.

- Root `package.json` declares `@mui/material`, `@mui/icons-material` and `@emotion/*` as dependencies. They duplicate `apps/web` and the root does not use them.
- `vitest` is only in the root devDependencies, but the `web` package runs `vitest run` and relies on hoisting.
- `@types/node ^20` while CI uses Node 22 and the local machine runs Node 24.13.0. There is no `engines` field or `.nvmrc`.
- `.vscode/settings.json` auto-approves `npm --workspace apps/web`, a leftover from before pnpm.

**ARC-04: inconsistent localisation accessor (Low).** Analysis.
`getLocalizedText(text, lang)` is used in most places, but
`ImageDescriptionSection.tsx:145`, `ReadingAspectSection.tsx:75` and
`ContextualMeaningSection.tsx:83` index `[language]` directly. Pick one so that
adding a language or fallback logic happens in one place.

**ARC-05: experimental framework flag (Low).** `experimental.globalNotFound`
(`next.config.ts`) is needed because the root layout lives under `[lang]`. It
works today, but re-check it on each Next upgrade.

**No circular dependencies were found** (manual import review of 26 source files).

## B. Code quality

- Naming, formatting and folder organisation are consistent. Comments explain _why_ (for example `storage.ts:24`, `DailyDeckGrid.tsx:31-32`).
- The largest components are `CardsView.tsx` (192 lines) and `DailyView.tsx` (192 lines). Neither is oversized.
- Mixed default and named exports (`ImageDescriptionSection` and `OrientationChip` are default, the rest named). Cosmetic.
- `CardDetailsDialog` keys `CardDetailsTabs` by `${card.id}-${orientationTab}` (`CardDetailsDialog.tsx:132`). Switching orientation therefore resets the section tab (UX-06).
- `DailyView` sets state in a mount effect with an eslint suppression (`DailyView.tsx:59-69`). This is acceptable for a one-time `localStorage` read. A `useSyncExternalStore` wrapper would also fix the cross-tab issue (DAT-02).
- No error boundaries (OPS-04).

## C. Tarot domain logic

| Check                                                                    | Result                                                       | Method                       |
| ------------------------------------------------------------------------ | ------------------------------------------------------------ | ---------------------------- |
| 78 unique card IDs                                                       | Pass                                                         | Script against package 0.3.0 |
| Major: 22 cards, `suit: null`, numbers 0–21                              | Pass                                                         | Script                       |
| Minor: 4 suits × 14, numbers 1–14, ID ends `-of-{suit}`                  | Pass                                                         | Script                       |
| Every bilingual field non-empty; no CJK in EN; no ASCII-only ZH; EN ≠ ZH | Pass (0 issues)                                              | Script                       |
| Duplicate upright/reversed meaning text across cards                     | None                                                         | Script                       |
| Simplified-only characters in ZH card data                               | None found (sample character set)                            | Script                       |
| Every card has an image mapping; no unmapped files                       | Pass (78/78)                                                 | Script                       |
| Shuffle uniformity (first position, 200,000 runs)                        | χ² = 50.4 (df 77; 95% critical about 98.5): no bias detected | Script                       |
| Shuffle does not mutate its input                                        | Pass                                                         | Script                       |
| Reversed rate                                                            | 0.5021                                                       | Script                       |
| `getDeckByScope` major/minor                                             | 22 / 56, all of the correct arcana                           | Script                       |
| `drawCardsFrom(cards, 78)` unique                                        | 78 unique (no duplicates)                                    | Script                       |
| `drawCardsFrom(cards, 100)`                                              | Returns 78 (clamped)                                         | Script                       |
| `drawCardsFrom(cards, -1)`                                               | **Returns 77 cards** (DOM-01)                                | Script                       |
| `drawRandomCardFrom([])`                                                 | Throws a clear error                                         | Script                       |
| `getAllCards() === cards` (shared mutable array)                         | true (DOM-03)                                                | Script                       |

**Card identity and selection.** The card the user taps is the card saved
(`DailyView.tsx:72-86`). Orientation is decided at tap time. This meets the
plan's requirement that "the card the user chooses is the card they receive".

**Shuffle semantics: the two models you asked about.**

1. _Shuffle all cards together:_ this is what happens today. Every shuffle and
   every scope change calls `getDeckByScope(getAllCards(), scope, true)` or
   `shuffleCards(current)` on the **whole** scoped pool (`DailyView.tsx:66, 91, 105, 134`).
2. _Set drawn cards aside and shuffle only the remaining cards:_ **not
   modelled.** There is no deck object holding `remaining[]` and `drawn[]`. For
   the Daily Draw it does not matter, because only one card is drawn and the
   deck is hidden afterwards (`setDeckCards([])`, `DailyView.tsx:85`). It
   **becomes a correctness requirement** for spreads and clarifiers, which must
   draw without replacement and keep drawn cards out of re-shuffles. The package
   helper `drawCardsFrom` draws without replacement in one shot, but it cannot
   draw incrementally (one tap at a time) or exclude cards already drawn.
   **DOM-02 (Medium):** add a small pure deck-state module, ideally in
   `tarot-kit`, for example:
   `createDeck(cards, {scope}) → {remaining, drawn}`, `shuffleRemaining(deck)`,
   `drawAt(deck, index)` and `drawTop(deck)`, plus tests for duplicate
   prevention. Which semantics clarifiers should use is decision **D-06**.

**Orientation.** A fixed 50/50 split. Many readers choose not to use reversals,
so this could become a preference (D-07, Enhancement).

**DOM-01 (Medium, package):** `drawCardsFrom` with a negative count:
`Math.min(-1, 78)` gives `slice(0, -1)`, which returns 77 cards. A non-integer
count is truncated silently. The app does not call it today. Fix it in
`tarot-kit` by validating `count` as a non-negative integer.

**DOM-03 (Low, package):** `getAllCards()` returns the exported `cards` array
itself, so any consumer that mutates it (for example `.sort()`) corrupts the
dataset for the whole page. Return a frozen array or a copy.

## D. npm package and dependency architecture

**Ownership today.** `sherbuilds/tarot-kit` owns the data, helpers, types,
images, the JSON export and the Python validator (CI checks that the export is
current). `arcana-nyx` owns only the app and font tooling. The responsibilities
are clean.

**Verified consumption.** The app resolves the published 0.3.0 and 0.2.1
packages from the registry through the pnpm store. There is no local source,
`link:` or `workspace:` reference. Published versions: tarot-kit 0.1.0–0.3.0;
images 0.1.0, 0.2.0, 0.2.1. The local `tarot-kit` repository has the same
versions with a clean tree. **I saw no drift.**

**Package build and exports.** ESM only, `exports["."]` with `types` and
`import`, `.d.ts` included. `files` excludes `dist/scripts`. The images package
exports `./images/*` and `./package.json`, which the copy script needs. Fine.

**PKG-01: release process (Medium).**

- No git tags or release notes in `tarot-kit` (`git tag` is empty). There is no CHANGELOG.
- Publishing is manual (`pnpm publish` from the package folder, per the README).
- Pre-1.0 caret ranges (`^0.3.0`) only accept 0.3.x patches, which is fine. Two breaking 0.x changes already happened (0.2.0 removed image URLs and changed IDs).
- The published `package.json` keeps `scripts.export:json`, which points at the excluded `dist/scripts`, and `scripts.test` (vitest), which is not declared. Harmless noise.
- Any data fix needs edit → publish → bump → reinstall. Co-developing a feature that touches both repositories has no documented local-link workflow.

**PKG-03: image payload (Medium).** 78 PNGs at 300×527, 21.9 MB in total, 281 KB
average. They are copied into `public/` and optimised on request by
`/_next/image` (verified: 329,126 B PNG → 25,812 B WebP at w=256). This works,
but on a hosted platform every first request costs optimiser CPU and may incur
cost (see D-08). Pre-converted WebP or AVIF in the package would cut install
size by about 90% and make the app host-agnostic.

**Card back aspect.** `arcananyx-tarotlight.png` is 400×600 (2:3), but it is drawn
inside a 300:527 frame with `objectFit: cover` (`DailyDeckGrid.tsx:51,70`), which
crops about 15% of the width. That is the visual half of UX-04.

### Repository strategy evaluation (decision D-01)

| Option                                                                                                                                                    | Pros                                                                                                  | Cons                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Monorepo with workspace packages** (the pre-23 Dec layout)                                                                                           | Atomic cross-cutting changes; one CI; no publish needed to test                                       | The app CI must build the packages; package history mixed with the app; publishing still needs discipline; you just moved away from this |
| **B. Separate repositories, consume published packages** (current)                                                                                        | Clear ownership; the app pins tested versions; the package is reusable by others; the app builds fast | Data fixes need a release; cross-repo features are slow; needs a release workflow and changelog                                          |
| **C. Hybrid: B plus a documented local link** (`pnpm link ../tarot-kit/packages/tarot-kit`, or a temporary `pnpm.overrides` with `link:` that CI rejects) | Keeps B's guarantees; fast local iteration                                                            | A link can be committed by accident (prevent with a CI guard); two repositories to keep in mind                                          |

**Recommendation:** **C**. Keep the current split. Add (1) Changesets or a tag
plus release-notes step in `tarot-kit`, (2) a short "co-developing with
tarot-kit" section in this README, and (3) a CI check that rejects
`link:`/`file:` specifiers in `apps/web/package.json`. Moving back to a monorepo
is only worth it if most upcoming work changes data and UI together (for
example if spreads and deck state are built in the package). Even then the
deck-state module is small enough to iterate in the app and upstream later.

## E. Data architecture and integrity

**Model (package).** `TarotCard { id, name, arcana, suit|null, number,
description, coreKeyword, meaning{upright,reversed}, readingAspects{5×},
contextualMeanings{4×}, image? }`. Every leaf is `LocalizedText {en, zh}`.

**Extensibility assessment.**

- _Languages:_ `LocalizedText` is a closed `{en, zh}` record and `SupportedLanguage = "en"|"zh"`. Adding a language is a breaking package change plus a dictionary update. That is acceptable at this size. A partial-translation fallback would need `Partial<Record<Lang,string>>` and logic in `getLocalizedText` (ARC-04).
- _Additional decks:_ there is no deck concept. Card IDs are global (`the-fool`), images are keyed by card ID in one package, and the card back is a single constant. A second artwork deck needs an image-set abstraction (`deckId → imageMap`), but it does **not** need a data restructure. Meanings are deck-independent.
- _Interpretations:_ meanings are single-sourced. Alternative interpretation sets (another author or school) would need `interpretations: Record<sourceId, …>`. Don't build this until it is needed.
- _Reading formats:_ spreads need new types (`SpreadTemplate {id, positions[{id,label:LocalizedText}]}`, `Reading {id, createdAt, spreadId, deckScope, cards[{cardId, orientation, positionId}], clarifiers[], notes}`). This is additive and needs no change to `TarotCard`.

**Persistence (app).** Verified by unit tests and the browser.

- Keys: `arcana-nyx-daily-draw` holds `{date, card: DrawnCard}` and stores **the whole card object**, a few KB of bilingual text. `arcana-nyx-daily-history` holds `DailyHistoryRecord[]` (ID only). Cap 30, one record per date.
- **DAT-01 (Medium):** no schema version on either key. `loadDailyDraw` validates `date` and `card.card` but not `orientation` (`storage.ts:99-111`). `isHistoryRecord` does not validate `deckScope`, or that `cardId` exists (unknown IDs are skipped silently at render, `DailyHistoryPanel.tsx:50-53`). Storing the whole card is redundant because it is re-read from the package anyway (`storage.ts:109-110`). **Recommendation:** store `{v:1, date, cardId, orientation, deckScope}` only, validate every field, and add a `migrate()` step. Do this **before** adding readings or journalling, because those records will be valuable to users.
- **DAT-02 (Medium, analysis):** the daily lock is per tab and checked only on mount.
  (a) A page left open across local midnight keeps showing yesterday's card as today's until reload.
  (b) If two tabs are opened before drawing, both show the deck; drawing in each overwrites today's `daily-draw` and history record with the last one, so the user gets two cards that day.
  There is no `storage` event listener and no re-check on `visibilitychange`. **Recommendation:** re-read on `focus`/`visibilitychange` and listen for `storage`; in `handleSelectCard`, refuse if a record for today now exists.
- **DAT-03 (Low):** history is silently truncated at 30. The panel shows 7 and entries are not interactive. There is no export or clear. This only matters if history becomes a feature (journalling).
- No server data, so no sync, backups or migrations exist. Data loss risk: clearing the browser or switching device loses everything. That is inherent to a local-first design and should be stated in the UI if readings become valuable (D-04).

## F. Security and privacy

Attack surface: static HTML/JS, one edge proxy, the Next image optimiser, a
non-sensitive language cookie and `localStorage`. There is no authentication,
API, user input sent to a server, database or secrets. `.env*` is gitignored and
no env files exist. `grep` for keys and tokens found none.

**SEC-01 (Critical, verified with `pnpm audit --prod`):** 54 advisories in the
production dependency tree (5 critical, 23 high, 22 moderate, 4 low), 38 of them
in `next@16.2.4`. They include unauthenticated RCE in the Image Optimization API
(patched ≥16.3.3 or ≥16.4.1), RCE in `next/og`, several middleware/proxy bypasses,
SSRF and DoS, plus transitive `sharp` (libvips/libheif/librsvg), `postcss`,
`nanoid`, `browserslist` and `source-map-js`. **This app uses the image
optimiser and a proxy.** I have not confirmed whether each advisory's
preconditions apply (several are Windows-only, Server Actions or `use cache`),
so exploitability is unverified. Severity stays Critical because the
deployment would expose the affected optimiser. **Action:** upgrade `next` and
`eslint-config-next` to ≥16.5.3 (latest on 2026-12-28), re-run `pnpm audit`, and
add Dependabot or Renovate (OPS-02). Full tree including dev dependencies: 76 advisories.

**SEC-02 (Medium, verified with curl):** `GET /en` returns no
`Content-Security-Policy`, `X-Frame-Options`/`frame-ancestors`,
`Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options` or HSTS. It
does send `X-Powered-By: Next.js`. Add `headers()` in `next.config.ts` and
`poweredByHeader: false`. A CSP needs a nonce or hash for the inline Emotion
`<style>` tags and Next's inline scripts.

**XSS review:** the only `dangerouslySetInnerHTML` is the Emotion SSR flush in
`providers.tsx:55-58`, which contains generated CSS only. All card text is
rendered through React text nodes. No URL parameters are rendered. **No XSS found.**

**Proxy:** `proxy.ts` builds the redirect URL from the request URL and the
allow-listed language only, so it is not an open redirect (verified: `/fr` →
`/en/fr`).

**External image URLs:** `/_next/image?url=https://example.com/...` → 400
(no `remotePatterns`), which is the correct default.

**SEC-03 (Low, privacy):** reading history in `localStorage` is plain text and
readable by any script on the origin. It is acceptable today. Once journals
exist, state in the UI that notes stay on the device, add "delete my data"
(FE-39), and keep the CSP strict, because a CSP is the main defence for
`localStorage` contents.

**Logging:** none in production code. No PII is collected. There are no
analytics or cookies other than the language cookie, so no consent banner is
needed at present.

## G. Performance (measured on the production build, local)

| Metric                                         | Value                                                          |
| ---------------------------------------------- | -------------------------------------------------------------- |
| Static HTML `/en` / `/en/daily` / `/en/cards`  | 42.7 KB / 30.7 KB / 174.4 KB                                   |
| First-load JS (gzip, sum of referenced chunks) | 403 KB / 426 KB / 426 KB                                       |
| Card data chunk (gzip)                         | 152 KB (duplicated across two route chunks)                    |
| `.next/static/chunks` total                    | 1.7 MB raw                                                     |
| Card image via optimiser (w=256, WebP)         | 25.8 KB (from 329 KB PNG)                                      |
| Rendered heights                               | Daily 2,028 px (78 backs in 13 rows); Library 15,439 px        |
| Library images                                 | `next/image` lazy by default; 78 requests while scrolling      |
| Fonts                                          | Latin preloaded; CJK subsets `preload: false`, `display: swap` |
| `/en` cache headers                            | `s-maxage=31536000`, SSG HIT                                   |

**Observations**

- ARC-01 is the main, measurable win.
- The `/cards` HTML is 174 KB, mostly SSR markup and Emotion CSS for 78 tiles. Consider server-rendering a lighter tile, or paging or sectioning by suit.
- Each tile has a large `radial-gradient` glow and two box-shadows (`TarotCardImage.tsx:45-73`, `DailyDeckGrid.tsx:52-61`). 78 of them is cheap on desktop but worth profiling on low-end Android once animations are added. Use `transform`/`opacity` only for animations.
- No Lighthouse or Web Vitals run was done (limitation).

## H. Technical debt summary

| Item                                                                    | Effort |
| ----------------------------------------------------------------------- | ------ |
| Stale `IMPLEMENTATION_PLAN.md` and `.github/prompts/` paths (DOC-01)    | S      |
| Root manifest duplicates, engines, `.vscode` leftover (ARC-03)          | XS     |
| Section component duplication, theme tokens (ARC-02)                    | S      |
| Storage schema versioning (DAT-01)                                      | S      |
| Leftover `.pyc` / `.venv` / empty `.pnpm-store` locally (not committed) | XS     |
