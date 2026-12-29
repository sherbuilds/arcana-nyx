# arcana-nyx

A personal tarot learning project.

## Packages

- `apps/web`: the Arcana Nyx web app (see its README)
- `tools/python`: the font subsetting script for the web app

The card data and images come from npm:
[`@cometpisces/tarot-kit`](https://www.npmjs.com/package/@cometpisces/tarot-kit) and
[`@cometpisces/tarot-kit-images`](https://www.npmjs.com/package/@cometpisces/tarot-kit-images),
developed in [sherbuilds/tarot-kit](https://github.com/sherbuilds/tarot-kit).

## Commands

```bash
pnpm install
pnpm dev     # run the web app
pnpm test    # unit tests
pnpm check   # format, build, lint, typecheck and test (what CI runs)
```

## End-to-end and accessibility tests

`apps/web/e2e` holds Playwright tests: a smoke suite (EN and ZH navigation,
Daily Draw, Card Library, image loading, console errors) and an accessibility
suite (axe WCAG 2.1 AA scans with no serious or critical violations allowed,
plus keyboard, focus and ARIA checks). Each runs on a desktop and a mobile
viewport. CI runs them in the `E2E and accessibility` job.

```bash
pnpm --filter web exec playwright install chromium   # once per machine, and after a Playwright upgrade
pnpm build
pnpm test:e2e        # starts `next start` on port 3100 and runs the suite
```

The versions come from the lockfile (`@playwright/test`, `@axe-core/playwright`);
do not use a globally installed Playwright. On Linux, add `--with-deps` to the
install command to get the system libraries.

To check a running site instead of a local build, set `E2E_BASE_URL`. The
smoke suite only reads pages and writes to the test browser's own
localStorage, so it is safe against production:

```bash
E2E_BASE_URL=https://arcana-nyx.vercel.app pnpm --filter web exec playwright test e2e/smoke.spec.ts
```

Failure traces are written to `apps/web/test-results` (ignored by git).
