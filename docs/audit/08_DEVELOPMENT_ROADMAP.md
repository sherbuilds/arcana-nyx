# 08: Development Roadmap

Effort scale: XS < 2 h · S ≤ 1 day · M 2–4 days · L 1–2 weeks · XL > 2 weeks
(one developer, part-time pace not assumed). **Nothing here starts until you
approve it.** Items that depend on an open decision say which one.

**Sequencing changes from the template.** Testing is pulled forward. A thin
E2E smoke test (part of Phase 1) protects the Phase 2 refactors and Phase 3
UI work. "Production readiness" (Phase 4) can ship **before** new features,
because the app is static and the blockers are small. Phase 5 is gated on D-03.

```mermaid
flowchart LR
  P0["Phase 0<br/>Blockers<br/>~2-3 days"] --> P1["Phase 1<br/>Foundations for<br/>core features<br/>~1 week"]
  P1 --> P2["Phase 2<br/>Architecture &<br/>maintainability<br/>~1 week"]
  P1 --> P3["Phase 3<br/>UI/UX refinement<br/>~1-2 weeks"]
  P0 --> P4["Phase 4<br/>Ship v0.1 publicly<br/>~3-4 days"]
  P2 --> P5["Phase 5<br/>Product expansion<br/>(per D-03)"]
  P3 --> P5
```

---

## Phase 0: Critical fixes and blockers

### R0.1 Upgrade Next.js and clear critical advisories

- **Objective:** remove known critical and high vulnerabilities.
- **Findings:** SEC-01, ARC-05, OPS-02
- **Value:** safe to deploy; avoids RCE exposure in the image optimiser.
- **Scope:** bump `next`, `eslint-config-next` (≥16.5.3), `react`/`react-dom` 19.3.x and MUI 9.x minor; add Renovate or Dependabot; add a non-blocking audit job.
- **Dependencies:** none. **Effort:** S. **Risks:** behaviour changes in the experimental `globalNotFound`, the `proxy` API or MUI styles.
- **Acceptance:** `pnpm audit --prod` has no critical or high issues (or documented exceptions); `pnpm check` green; manual smoke test of the three pages and the 404.
- **Done:** merged PR, CI green, update bot active.

### R0.2 Decide and record card-content provenance

- **Objective:** remove the legal uncertainty before anything is public.
- **Findings:** CNT-01, CNT-03. **Decision:** D-02.
- **Value:** protects you and package users.
- **Scope:** write down the source of each text field; choose: permission, rewrite, or keep as private or unpublished; update the `tarot-kit` LICENSE/NOTICE and README; add a Credits section in the app.
- **Effort:** S (documentation) to XL (if a full rewrite of 78 × ~30 fields is needed). **Risks:** a rewrite delays public launch.
- **Acceptance:** NOTICE file exists; licence statement is accurate; Credits shown in the app.
- **Done:** decision logged in `docs/DECISIONS.md`.

### R0.3 Retire stale planning documents

- **Objective:** one accurate source of truth for humans and AI agents.
- **Findings:** DOC-01, DOC-02, DOC-03
- **Scope:** move `IMPLEMENTATION_PLAN.md` and `.github/prompts/…` to `docs/archive/`; add a short `CLAUDE.md` (commands, structure, conventions, "packages come from npm"); `docs/DECISIONS.md`; add `.pnpm-store` to `.gitignore`.
- **Effort:** S. **Risks:** none.
- **Acceptance:** no document references `packages/` or `validate_cards.py` as present.
- **Done:** merged; README links to them.

## Phase 1: Core functionality completion (foundations)

### R1.1 Versioned, validated local storage

- **Findings:** DAT-01, DAT-02, DAT-03 (cap policy)
- **Value:** user data survives future changes; daily lock is reliable.
- **Scope:** `{v:1}` ID-only records; validators; `migrate()` from the current shape; re-check on focus/visibility/`storage` events; re-check before saving.
- **Effort:** S–M. **Risks:** a migration bug loses today's draw. Mitigate with tests on fixtures of the current format.
- **Acceptance:** unit tests for migration and validation; a two-tab draw is refused; the midnight rollover shows the deck after focus.
- **Done:** tests green; E2E (R1.3) covers the two-tab case.

### R1.2 Deck-state module (draw without replacement)

- **Findings:** DOM-02, DOM-01, DOM-03. **Decision:** D-06, and D-01 for where it lives.
- **Value:** prerequisite for spreads, clarifiers and drawn/remaining counts; makes "set aside and shuffle remaining" explicit and testable.
- **Scope:** `createDeck`, `shuffleRemaining`, `drawAt`, `drawTop`, `reset`; immutable; injectable RNG; fix `drawCardsFrom` validation; freeze `cards`.
- **Effort:** M. **Risks:** API churn if built in the package too early. Option: build in the app, then upstream.
- **Acceptance:** property tests show no duplicates, `drawn ∪ remaining = pool`, drawn cards never reshuffled, and an empty deck throws.
- **Done:** published (if in the package) or exported from `apps/web/src/lib/deck.ts`.

### R1.3 Test harness: component tests + Playwright smoke + axe

- **Findings:** TST-01, TST-02, TST-03
- **Scope:** jsdom for component tests; 5–6 Playwright specs (see 05); a contract test for `tarot-kit`; coverage report.
- **Effort:** M. **Risks:** flaky E2E. Mitigate with SSG plus `next start` and no network.
- **Acceptance:** CI runs E2E on every PR; axe reports zero serious issues on the three pages (after R3.1).
- **Done:** documented in README.

## Phase 2: Architecture and maintainability

### R2.1 Move the dataset out of client bundles

- **Findings:** ARC-01, UX-05 (part)
- **Value:** roughly 100–150 KB gzip less JS on Home and Library; faster on mobile.
- **Scope:** server-render counts and library tiles; load card details on demand (dynamic import or per-card JSON); keep the Daily deck client-side but with IDs only.
- **Effort:** M. **Risks:** dialog latency (prefetch on hover or focus).
- **Acceptance:** measured gzip JS on `/en` and `/en/cards` is at least 100 KB lower than the baseline (403/426 KB); E2E green.
- **Done:** before/after numbers recorded in the PR.

### R2.2 Theme tokens and shared primitives

- **Findings:** ARC-02, ARC-04, UX-03, UX-10
- **Scope:** palette tokens (suits, orientation, focus); `PillToggleGroup`; `MeaningChipsSection`; one localisation accessor; `:lang(zh-Hant)` font stacks.
- **Effort:** S–M. **Acceptance:** no hex literals outside `theme/`; visual snapshots unchanged except for intended fixes.

### R2.3 Manifest and toolchain hygiene

- **Findings:** ARC-03, OPS-03, PKG-02
- **Scope:** remove root MUI and Emotion; add vitest to `web`; `engines` + `.nvmrc` (22); `@types/node` 22; CI guard against `link:`/`file:`; README "co-developing with tarot-kit".
- **Effort:** XS–S.

### R2.4 Package release workflow (`tarot-kit` repository)

- **Findings:** PKG-01, PKG-03, CNT-02. **Decision:** D-01, D-08.
- **Scope:** Changesets or tags + GitHub Releases; clean the published manifest; validator rule for EN/ZH segment parity; fix the 33 mismatches; optional WebP image build.
- **Effort:** M. **Acceptance:** tagged release with notes; validator passes with the new rule.

## Phase 3: UI/UX refinement

### R3.1 Accessibility fixes

- **Findings:** UX-01, UX-02, UX-03, UX-07, UX-15, UX-06, UX-11
- **Effort:** S. **Acceptance:** axe has no serious issues; the dialog announces the card name; keyboard-only draw works; contrast ≥4.5:1 for text.

### R3.2 Tactile deck: ribbon, select-then-reveal, quiet motion

- **Findings:** UX-04, FE-16–FE-19. **Decision:** D-05.
- **Scope:** ribbon or fan layout of overlapping backs; two-step selection; reveal (flip or fade, about 400 ms) from the chosen card's position; shuffle feedback; drawn/remaining count (with R1.2); correct card-back ratio; reduced-motion fallbacks.
- **Effort:** L. **Risks:** performance on low-end phones (78 layered elements). Animate `transform`/`opacity` only and profile on a real device.
- **Acceptance:** the deck fits about one viewport at 375×812; a scroll gesture never draws a card; 60 fps on a mid-range Android (measured); reduced motion has no animation.

### R3.3 Shell and library polish

- **Findings:** UX-05, UX-09, UX-12, UX-13, UX-14. **Decision:** D-09 (copy).
- **Scope:** safe-area insets and `100dvh`; sticky filter; dialog prev/next; `/cards/[id]`; localised history dates with tap-to-open; auto-open only after drawing; rewrite copy in the Nyx voice.
- **Effort:** M.

## Phase 4: Production readiness and first public release

### R4.1 Hosting, headers, metadata, monitoring

- **Findings:** OPS-01, SEC-02, UX-08, OPS-04, SEC-03. **Decision:** D-08.
- **Scope:** host setup with preview and production; `headers()` + CSP; favicon, manifest, robots, sitemap, OG; `error.tsx` and `global-error.tsx`; Sentry or similar; privacy note; rollback doc.
- **Dependencies:** R0.1, R0.2. **Effort:** M.
- **Acceptance:** every item in the 06 checklist ticked; E2E passes against the preview URL.
- **Done:** public URL live; rollback rehearsed once.

## Phase 5: Product enhancements (gated on D-03)

Pick **one** slice first. Each builds on R1.1 and R1.2.

| Item                                                                                                                                  | Findings                             | Value                                                                                       | Effort | Depends on       |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------- | ------ | ---------------- |
| R5.1 Spread readings (3-card, then 5) with positions, clarifiers and saved readings                                                   | PRD-01, FE-31–33                     | Turns the app from a single ritual into a real reading tool                                 | L      | R1.1, R1.2, D-06 |
| R5.2 Reflection and journal: a short Nyx prompt after each draw, an optional note, a history list with detail view, export and delete | PRD-02, FE-34, FE-39, DAT-03, SEC-03 | Retention and differentiation (the "you've seen this before" loop) at low cost; local-first | M–L    | R1.1, D-09       |
| R5.3 Learning quiz with a review queue                                                                                                | FE-35                                | Learning goal from the plan                                                                 | L      | R2.1             |
| R5.4 Preferences: reversals on/off, default scope, reset data                                                                         | DOM-04, FE-38                        | Small, common expectation                                                                   | S      | R1.1, D-07       |
| R5.5 Accounts and sync                                                                                                                | PRD-03                               | Cross-device                                                                                | XL     | D-04             |
| R5.6 PWA/offline, sharing, multiple decks                                                                                             | FE-40–44                             | Optional                                                                                    | M each | D-08             |

**Suggested order (if you agree):** R5.4 → R5.2 → R5.1 → R5.3, with R5.5 deferred.
R5.2 delivers the product's stated differentiator (Nyx) with the least new
machinery. R5.1 is the biggest single step toward a "reading" product.
