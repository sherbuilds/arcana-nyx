# Arcana Nyx: Audit Executive Summary

Audit date: 2026-12-28. Commit audited: `8d0076c` (`main`, clean working tree).
Scope: the `arcana-nyx` repository. The published `@cometpisces/tarot-kit` and
`@cometpisces/tarot-kit-images` packages and the sibling `tarot-kit` repository
were inspected read-only.

## Overall assessment

Arcana Nyx is a small, tidy, well-structured **early-stage MVP**: a Next.js 16 /
React 19 / MUI 9 web app with two working features (Daily Draw and Card
Library) in English and Traditional Chinese, built on a separately published
tarot data package. The code is clean, typed, linted, formatted and covered by a
small unit-test suite that passes in CI. The card dataset passes every
structural check I ran: 78 unique cards, correct suits and numbers, all images
mapped, and no empty strings in either language.

It is **not ready for a public release**. The app has never been deployed, the
pinned Next.js version has critical published advisories, the provenance and
licence of the card-meaning text are undocumented, and most of the planned
product (spreads, saved readings, journalling, quiz, the Nyx guide character, the
tactile deck interaction) has not been built yet.

**Current development stage:** Milestone A ("Core App") is about 70% done.
Milestones B to E (Learning, Reading, Persistence, Publish) have not started,
apart from publishing the npm packages.

## Key strengths

- Clear, small codebase (about 2,750 lines of TS/TSX in `apps/web/src`). Components
  are sensibly split, there is no dead code and lint passes with no warnings.
- The tarot data is good: a rich bilingual model (meaning, five reading aspects
  and four contexts per orientation), and it passes structural validation.
- The shuffle is a correct Fisher–Yates. I measured no bias (χ² = 50.4, df 77, over
  200,000 shuffles), the reversed rate is 50.2%, and the input array is never
  mutated.
- The selected card is the card the user receives. There is no hidden second random draw.
- i18n is done well: language-prefixed static routes, a cookie and
  `Accept-Language` redirect, one dictionary checked for parity, and the
  correct `zh-Hant` document language.
- Defensive `localStorage` access: corrupt, blocked and full storage are handled and tested.
- CI runs format, build, lint, typecheck and tests on every PR. Pre-commit hooks are in place.
- The app consumes the **published** npm packages (verified through pnpm store
  symlinks), not local source.

## Major weaknesses

- Scope: the product is thin today, with one ritual (one card a day) and a reference
  library. There are no spreads, no reading notes or journalling, and no learning loop.
- The deck interaction is a 6×13 grid of card backs. It has no ribbon or fan
  layout, no shuffle or reveal animation, and no drawn or remaining counts.
- Accessibility defects in the shared card dialog: it has no accessible name and
  its tabs have no tabpanels. Some meaningful text has 2.56:1 contrast.
- Every route is a client component and ships the full bilingual card dataset
  (about 152 KB gzip). Total JS is about 400 KB gzip per route.
- No deployment, monitoring, security headers, favicon or manifest.
- The project documentation is out of date: `IMPLEMENTATION_PLAN.md` describes
  a repository layout that no longer exists.

## Critical risks

| Risk                                                                                                            | Finding |
| --------------------------------------------------------------------------------------------------------------- | ------- |
| `next@16.2.4` has 5 critical (RCE) and 11+ high advisories. Fixed in ≥16.4.1; 16.5.3 is current                 | SEC-01  |
| Card text provenance and licence are undocumented, while the package is published under MIT. Unverified IP risk | CNT-01  |
| No hosting, monitoring or release process (cannot ship or roll back safely)                                     | OPS-01  |

## Production readiness

**Not production-ready (maturity 2/5).** For a personal, local-first app the
blockers are few and mostly small: upgrade Next, resolve the content licence,
add security headers and a favicon, deploy with monitoring, and fix the dialog
accessibility. See `06_PRODUCTION_READINESS.md`.

## Top five priorities

1. **Upgrade Next.js and its transitive dependencies, and add automated dependency updates** (SEC-01, OPS-02). Effort S.
2. **Decide and document the provenance and licence of the card content** (CNT-01, decision D-02). Effort S to M, mostly non-engineering.
3. **Make the app deployable**: hosting, security headers, favicon and metadata, error boundary, monitoring (OPS-01, SEC-02, UX-08, OPS-04). Effort M.
4. **Fix accessibility defects in the shared card dialog and controls** (UX-01, UX-02, UX-03). Effort S.
5. **Decide the next product slice** (D-03), then build the deck-state model it needs (DOM-02). For spreads, that means a draw-without-replacement deck with drawn and remaining state. Effort M to L.

## Recommended next steps

1. Review `07_FINDINGS_REGISTER.md` and `09_DECISIONS_REQUIRED.md`, and approve or reject by ID.
2. Do Phase 0 of `08_DEVELOPMENT_ROADMAP.md` (security upgrade, licence decision, stale-doc cleanup).
3. Pick the next feature slice (D-03) and the deck-interaction design (D-05) before any UI work.

## Audit limitations

- **Browser inspection was limited.** I could not resize the Chrome window below
  606 px, so the viewport was 1920 px wide. The app constrains itself to a 430 px
  column, so the layout was representative, but the `sm` breakpoint (bottom-sheet
  dialog, `isSmall`) was **not** exercised. No real mobile device or touch input was tested.
- I did not click the language switch, the Shuffle button or the scope buttons
  in the browser. I reviewed them in code only.
- Edge cases for midnight rollover and two open tabs come from code analysis.
  I did not reproduce them.
- I ran no Lighthouse or axe tooling. Contrast ratios were computed by hand from theme colours.
- CNT-01 is a **risk, not a confirmed infringement**: I did not compare the card
  text with any source material.
- I read the `tarot-kit` source repository but did not run its tests or Python validator.
- `pnpm audit` and `pnpm outdated` reflect the npm registry on the audit date.

## Report index

| File                           | Contents                                                               |
| ------------------------------ | ---------------------------------------------------------------------- |
| `01_CURRENT_STATE.md`          | Architecture, stack, modules, data flow, diagrams                      |
| `02_FEATURE_INVENTORY.md`      | Feature matrix and status                                              |
| `03_TECHNICAL_AUDIT.md`        | Architecture, code, dependencies, package, data, security, performance |
| `04_UI_UX_AUDIT.md`            | Journeys, usability, accessibility, design system                      |
| `05_TESTING_AND_VALIDATION.md` | Commands run, results, gaps, test strategy                             |
| `06_PRODUCTION_READINESS.md`   | Readiness by area, blockers, checklist                                 |
| `07_FINDINGS_REGISTER.md`      | Deduplicated findings with stable IDs                                  |
| `08_DEVELOPMENT_ROADMAP.md`    | Phased roadmap                                                         |
| `09_DECISIONS_REQUIRED.md`     | Decisions that need your approval                                      |
