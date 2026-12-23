# Arcana Nyx web app

Next.js app for daily tarot draws and a card library, in English and
Traditional Chinese.

## Running it

From the repository root:

```bash
pnpm install   # also copies the card images into public/images/rider-waite
pnpm dev       # http://localhost:3000
```

## How it is organised

- **Languages:** every page lives under `src/app/[lang]` (`/en/...`, `/zh/...`).
  `src/proxy.ts` redirects unprefixed URLs (and old `?lang=` links) using the
  saved language cookie, then the browser's language. All UI text is in
  `src/lib/glossary.ts`; Chinese text is Traditional, to match the card data.
- **Daily draw:** one card per local calendar day, saved in `localStorage`
  (`src/lib/storage.ts`). The Reset button only appears in development.
- **Card images:** come from `@cometpisces/tarot-kit-images` and are copied by
  `scripts/copy-card-images.mjs` on install, dev and build. The copy is not
  committed.
- **Fonts:** self-hosted subsets in `src/fonts`, loaded in `src/theme/fonts.ts`.
  After adding Chinese UI text, rebuild them with
  `tools/python/scripts/subset_fonts.py`.

## Tests

```bash
pnpm --filter web test
```
