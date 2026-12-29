# 01: Current State

## Technology stack

| Layer             | Technology                                                       | Version (installed)        | Notes                                                             |
| ----------------- | ---------------------------------------------------------------- | -------------------------- | ----------------------------------------------------------------- |
| Framework         | Next.js (App Router, Turbopack)                                  | 16.2.4                     | `experimental.globalNotFound` enabled (`apps/web/next.config.ts`) |
| UI runtime        | React / React DOM                                                | 19.2.4                     |                                                                   |
| Component library | MUI Material + Icons                                             | 9.0.1                      | Emotion SSR cache in `src/app/providers.tsx`                      |
| Styling           | Emotion (`sx` props), one CSS file for font stacks               | 11.14                      | No Tailwind (empty `postcss.config.mjs`)                          |
| Language          | TypeScript (strict)                                              | 5.9.3                      | `@/*` path alias                                                  |
| Tarot data        | `@cometpisces/tarot-kit` (npm)                                   | 0.3.0                      | ESM, types included                                               |
| Card images       | `@cometpisces/tarot-kit-images` (npm)                            | 0.2.1                      | 78 PNGs, 21.9 MB total                                            |
| Tests             | Vitest                                                           | 5.1.2 (root devDependency) | Node environment, 3 files, 20 tests                               |
| Lint/format       | ESLint 9 (`next/core-web-vitals`, `next/typescript`), Prettier 3 |                            |                                                                   |
| Hooks             | Husky + lint-staged                                              |                            | Prettier and ESLint on staged files                               |
| CI                | GitHub Actions                                                   | Node 22, pnpm 10.7.0       | `pnpm check`                                                      |
| Package manager   | pnpm workspace (`apps/*`)                                        | 10.7.0                     | Local Node was v24.13.0                                           |
| Tooling           | Python (`tools/python`)                                          | ≥3.11                      | Font subsetting only                                              |
| Persistence       | Browser `localStorage` + one cookie                              |                            | No backend, database or auth                                      |
| Hosting           | **None configured**                                              |                            | No `vercel.json`, Dockerfile or deploy workflow                   |

## Repository structure

```
arcana-nyx/
├── .github/
│   ├── workflows/ci.yml                  CI: install + pnpm check
│   └── prompts/plan-dailyDrawEnhancements.prompt.md   (historical plan; stale paths)
├── .husky/pre-commit                     pnpm lint-staged
├── IMPLEMENTATION_PLAN.md                (historical; largely stale, see DOC-01)
├── NYX_CHARACTER_GUIDE.md                Product voice and character concept
├── README.md                             Short and accurate
├── package.json                          Root scripts (check, build, lint, test…)
├── pnpm-workspace.yaml                   packages: apps/*
├── apps/web/                             The only app
│   ├── scripts/copy-card-images.mjs      Copies PNGs from npm package into public/
│   ├── public/images/                    Logo, card back (rider-waite/ is generated, gitignored)
│   ├── src/
│   │   ├── proxy.ts                      Language redirect (Next 16 "proxy" = middleware)
│   │   ├── app/
│   │   │   ├── [lang]/layout.tsx         Root layout per language (SSG en/zh)
│   │   │   ├── [lang]/page.tsx → HomeView.tsx
│   │   │   ├── [lang]/cards/page.tsx → CardsView.tsx
│   │   │   ├── [lang]/daily/page.tsx → DailyView.tsx (+ components/, utils.ts)
│   │   │   ├── global-not-found.tsx      Bilingual 404
│   │   │   ├── AppNavbar.tsx, BottomNav.tsx, providers.tsx
│   │   ├── components/                   Card dialog, tabs, sections, image, chip
│   │   ├── lib/                          i18n, glossary (all UI text), storage, cardImages
│   │   ├── theme/                        MUI theme, local fonts
│   │   └── fonts/                        4 subset woff2 + OFL licence
│   └── test/                             i18n, proxy, storage tests
└── tools/python/                         subset_fonts.py + pyproject
```

Untracked local leftovers (gitignored or empty): `.venv/` (pytest),
`tools/python/scripts/__pycache__/validate_cards.cpython-313.pyc` (the source
moved to `tarot-kit`), and an empty `.pnpm-store/`.

## Application modules

| Module         | Files                                                                                                                                                                                             | Responsibility                                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Routing / i18n | `src/proxy.ts`, `src/lib/i18n.ts`, `app/[lang]/layout.tsx`                                                                                                                                        | Prefix every URL with `/en` or `/zh`. Redirect unprefixed and legacy `?lang=` URLs. Static params; `dynamicParams = false` |
| UI text        | `src/lib/glossary.ts`                                                                                                                                                                             | Typed bilingual dictionary (`UiText`), deck-scope options, orientation labels                                              |
| App shell      | `AppNavbar.tsx`, `BottomNav.tsx`, `providers.tsx`, `theme/*`                                                                                                                                      | Sticky header with language switch, fixed bottom nav (Daily, Library), MUI theme, Emotion SSR                              |
| Home           | `HomeView.tsx`                                                                                                                                                                                    | Title, card counts, links                                                                                                  |
| Card Library   | `cards/CardsView.tsx`                                                                                                                                                                             | Two-column grid of 78 cards, suit and arcana filter, opens `CardDetailsDialog`                                             |
| Daily Draw     | `daily/DailyView.tsx` + `DeckScopeSelector`, `DailyDeckGrid`, `DailyHistoryPanel`                                                                                                                 | Scope selection, shuffle, pick a face-down card, daily lock, history                                                       |
| Card details   | `components/CardDetailsDialog.tsx`, `CardDetailsTabs.tsx`, `ImageDescriptionSection.tsx`, `ReadingAspectSection.tsx`, `ContextualMeaningSection.tsx`, `OrientationChip.tsx`, `TarotCardImage.tsx` | Upright/Reversed tabs × Meaning/Aspects/Contexts sections, swipe navigation                                                |
| Persistence    | `src/lib/storage.ts`                                                                                                                                                                              | Today's draw plus a 30-entry history in `localStorage`, local-date key                                                     |
| Images         | `src/lib/cardImages.ts`, `scripts/copy-card-images.mjs`                                                                                                                                           | Card ID → `/images/rider-waite/<file>`                                                                                     |

## Data flow

```mermaid
flowchart LR
  subgraph npm["npm registry"]
    TK["@cometpisces/tarot-kit 0.3.0<br/>78 cards · helpers · types"]
    TKI["@cometpisces/tarot-kit-images 0.2.1<br/>78 PNG · imageMap"]
  end
  subgraph build["Build time (apps/web)"]
    CP["copy-card-images.mjs<br/>(postinstall/predev/prebuild)"]
    PUB["public/images/rider-waite/*.png"]
    SSG["next build → SSG /en /zh × home, cards, daily"]
  end
  subgraph client["Browser"]
    PX["proxy.ts<br/>redirect to /{lang}"]
    UI["Client components<br/>(full card dataset in bundle)"]
    LS[("localStorage<br/>arcana-nyx-daily-draw<br/>arcana-nyx-daily-history")]
    CK[("cookie arcana-nyx-lang")]
    IMG["/_next/image optimiser<br/>PNG→WebP"]
  end
  TKI --> CP --> PUB --> IMG --> UI
  TK --> SSG --> UI
  TK --> UI
  PX --> UI
  UI <--> LS
  UI --> CK --> PX
```

### Daily Draw state machine (as implemented)

```mermaid
stateDiagram-v2
  [*] --> Loading: mount (isMounted=false)
  Loading --> Restored: loadDailyDraw() finds today's record
  Loading --> Picking: no record → shuffled full deck
  Picking --> Picking: change scope (reshuffle scope) / Shuffle
  Picking --> Drawn: click card → random orientation → saveDailyDraw()
  Restored --> Drawn
  Drawn --> DialogOpen: auto-open / "View details"
  DialogOpen --> Drawn: close
  Drawn --> Picking: Reset (development builds only)
```

There is no drawn/remaining deck state. Each scope change or shuffle produces
a fresh deck from the full pool (`DailyView.tsx:89-92`, `:134`).

## Package relationships

```mermaid
flowchart TB
  subgraph repoA["github: sherbuilds/arcana-nyx (this repo)"]
    WEB["apps/web (private, 'web')"]
  end
  subgraph repoB["github: sherbuilds/tarot-kit (separate repo)"]
    P1["packages/tarot-kit 0.3.0"]
    P2["packages/tarot-kit-images 0.2.1"]
    PY["tools/python validate_cards.py + cards.generated.json (CI)"]
  end
  P1 -- "pnpm publish" --> REG[(npm)]
  P2 -- "pnpm publish" --> REG
  REG -- "^0.3.0 / ^0.2.1" --> WEB
  P2 -. devDependency .-> P1
```

**Verified:** `apps/web/node_modules/@cometpisces/*` are symlinks into
`node_modules/.pnpm/@cometpisces+tarot-kit@0.3.0` and `...-images@0.2.1`, so the app
uses the published tarballs. No `workspace:`, `link:` or `file:` reference
exists. The repositories split at commit `d9556cb` (2026-12-23). Before that the
packages lived under `packages/`.

## Dependencies (direct)

`apps/web`: next 16.2.4, react 19.2.4, @mui/material and icons 9.0.1, @emotion/\*,
the two tarot packages. Dev: eslint 9, eslint-config-next 16.2.4, typescript 5,
@types/node ^20, @types/react 19.

Root: **also** declares @mui/material, @mui/icons-material and @emotion/\* as
dependencies (duplicates; see ARC-03), plus husky, lint-staged, prettier and vitest.

## Implemented user journeys

1. **First visit:** `/` → 307 to `/en` or `/zh` (cookie, then Accept-Language) → Home with card counts → Daily Draw or Card Library.
2. **Daily draw:** `/en/daily` → choose scope (Full 78, Major 22, Minor 56) → optional Shuffle → tap a face-down card → random orientation → details dialog opens (Upright/Reversed × Meaning/Aspects/Contexts) → close → today's card summary and history (last 7 shown).
3. **Return the same day:** the saved draw is restored and the dialog opens automatically. The deck is hidden.
4. **Return the next day:** yesterday's draw is cleared, the deck is shown, and history keeps one record per date (at most 30).
5. **Browse the library:** `/en/cards` → filter All, Major or a suit → tap a card → the same dialog, starting Upright.
6. **Switch language:** header switch → cookie set → `router.replace` to the same path in the other language.
7. **Unknown URL:** bilingual global 404.
