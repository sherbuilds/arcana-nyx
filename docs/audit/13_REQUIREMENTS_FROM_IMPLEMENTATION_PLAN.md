# 13: Requirements Preserved from Planning Documents (addendum)

Clarification 8: this preserves valid product requirements before anything is
archived. The sources are `IMPLEMENTATION_PLAN.md` (IP),
`.github/prompts/plan-dailyDrawEnhancements.prompt.md` (PR) and
`NYX_CHARACTER_GUIDE.md` (NYX).

These are **intended** requirements. They become committed requirements only
once you approve them (D-03). The table records which ones your interim
decisions changed. Status is as of 2026-12-28, verified where noted (see 14).

Status key:

- **Met**: implemented and observed working.
- **Partly**: implemented with gaps.
- **Differs**: implemented differently from the plan.
- **Open**: not implemented.
- **Moved**: now owned by `tarot-kit`.
- **Superseded**: replaced by a later decision.

## Daily Draw

| REQ    | Requirement                                                                                                   | Source                     | Status   | Notes / interim decision                                                                                   |
| ------ | ------------------------------------------------------------------------------------------------------------- | -------------------------- | -------- | ---------------------------------------------------------------------------------------------------------- |
| REQ-01 | Face-down deck the user chooses from (not a single tap target)                                                | IP §4, Phase 18            | Met      | 78 backs (verified)                                                                                        |
| REQ-02 | Mobile-first layout: fanned/stacked, horizontal-scroll deck or grouped rows rather than a strict 78-card grid | IP §4                      | **Open** | Flat 6×13 grid. **D-05: overlapping horizontal or gently curved ribbon** (radial fan not approved)         |
| REQ-03 | Hover/focus lift, glow or tilt                                                                                | IP §4, Phase 18            | Met      | Hover lift and glow; focus ring                                                                            |
| REQ-04 | Keyboard selection without hover                                                                              | IP §4                      | Met      | Verified: 7 Tabs to the first card, Enter opens the dialog                                                 |
| REQ-05 | The selected card is the card received (no second random draw)                                                | IP §4                      | Met      | Verified                                                                                                   |
| REQ-06 | Deck scope: Full 78 / Major 22 / Minor 56                                                                     | IP §4, Phase 18            | Met      | Verified 22 for Major                                                                                      |
| REQ-07 | Changing scope resets the unsaved deck                                                                        | IP §4                      | Met      | Code: reshuffles the new scope                                                                             |
| REQ-08 | Store the scope with the draw history                                                                         | IP §4                      | Met      | `deckScope` stored                                                                                         |
| REQ-09 | Explicit shuffle action backed by a shared helper                                                             | IP §4, Phase 18/20         | Met      | `shuffleCards` from the package; size preserved (verified)                                                 |
| REQ-10 | Shuffle animation, kept light for mobile                                                                      | IP §4                      | **Open** |                                                                                                            |
| REQ-11 | Deck order stays stable until shuffle or scope change                                                         | IP Phase 18                | Met      |                                                                                                            |
| REQ-12 | One draw per day, stored by date, restored on load                                                            | IP Phase 18                | Partly   | Multi-tab and midnight defects reproduced (DAT-02). **D-10: consumed only on explicit confirm and reveal** |
| REQ-13 | Store the orientation with the card                                                                           | IP Phase 18                | Met      |                                                                                                            |
| REQ-14 | Language toggle independent of stored card data                                                               | IP Phase 18                | Met      | The restored draw shows in both languages (verified)                                                       |
| REQ-15 | Clear/reset for local testing                                                                                 | IP Phase 18                | Met      | Development-only button                                                                                    |
| REQ-16 | Result in a modal or bottom sheet rather than a new page                                                      | IP §4, Phase 19            | Met      | Bottom sheet on phones (verified at 390 px)                                                                |
| REQ-17 | Result sections via tabs, stepper or left/right: Overview, Meaning, Aspects, Context                          | IP Phase 19                | Differs  | Upright/Reversed × Meaning/Aspects/Contexts; swipe works (verified); no visible left/right controls        |
| REQ-18 | Closing the result returns to the deck simulation "when allowed"                                              | IP §4, Phase 19            | Differs  | After a draw the deck is hidden by design (the daily lock)                                                 |
| REQ-19 | Accessible modal: Escape, close control, keyboard navigation                                                  | IP Phase 19                | Partly   | Escape and close work; no accessible name; focus not returned (UX-01, UX-16)                               |
| REQ-20 | Save completed draws into history                                                                             | IP Phase 19                | Met      |                                                                                                            |
| REQ-21 | Card reveal transition (about 400 ms)                                                                         | PR §Further considerations | **Open** | D-10: the reveal becomes the consuming step                                                                |

## Card Library and details

| REQ    | Requirement                                                                                | Source          | Status   | Notes                                                                                                                 |
| ------ | ------------------------------------------------------------------------------------------ | --------------- | -------- | --------------------------------------------------------------------------------------------------------------------- |
| REQ-22 | Grid of all 78 cards, filter by Major and suits, count per filter                          | IP Phase 12     | Met      |                                                                                                                       |
| REQ-23 | Detail modal: larger image, core keyword, description, upright/reversed, aspects, contexts | IP Phase 12     | Met      |                                                                                                                       |
| REQ-24 | Detail modal split into sections instead of a long scroll                                  | IP Phase 22     | Met      |                                                                                                                       |
| REQ-25 | Previous/next card within the current filtered results                                     | IP §4, Phase 22 | **Open** |                                                                                                                       |
| REQ-26 | Preserve modal state when switching language                                               | IP §4, Phase 22 | **Open** | The dialog is modal, so language can't be switched while it is open; after switching, the dialog is closed (verified) |
| REQ-27 | Dedicated `/cards/[id]` route with back link                                               | IP Phase 23     | **Open** | 404 today                                                                                                             |
| REQ-28 | Suit-specific glow colours in the grid                                                     | PR Step 9       | Met      |                                                                                                                       |
| REQ-29 | Card faces at the Rider-Waite aspect ratio; reversed rotated 180°                          | PR              | Met      | Ratio 300:527 (the PR's 70×120 mm was superseded by the image ratio); reversal verified                               |

## Readings, history, journalling (D-03 sequence: spreads → history → journalling)

| REQ    | Requirement                                                                                                                                     | Source          | Status | Notes                                                                                                         |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ------ | ------------------------------------------------------------------------------------------------------------- |
| REQ-30 | `/spread` with predefined layouts: 3 (Past/Present/Future), 5 (Situation/Challenge/Advice/Hidden Influence/Outcome), 7, 10 (Celtic Cross style) | IP §4, Phase 24 | Open   | Start with 3 and 5                                                                                            |
| REQ-31 | Spread templates with position IDs, labels, descriptions, layout coordinates                                                                    | IP §4           | Open   | Ownership (package or app) is for the tarot-kit audit                                                         |
| REQ-32 | Draw from the selected scope without replacement using a shuffled deck                                                                          | IP §4, Phase 24 | Open   | **D-06: engine supports both full-deck and remaining-only reshuffle; each workflow chooses.** DOM-02 deferred |
| REQ-33 | Manual clarifier cards (+1) attached to the spread or a position                                                                                | IP §4, Phase 24 | Open   |                                                                                                               |
| REQ-34 | Saved reading record: date/time, scope, spread type, card IDs, orientations, positions, clarifier links, notes                                  | IP Phase 25     | Open   | D-04: versioned local schema, sync-ready                                                                      |
| REQ-35 | Store IDs and orientations only; rehydrate with `getCardById()`                                                                                 | IP §4, Phase 20 | Partly | History does; today's draw stores the whole card object (DAT-01)                                              |
| REQ-36 | localStorage utilities for daily history, spreads, saved readings, quiz progress, language preference                                           | IP Phase 20/27  | Partly | Daily only. Language is a cookie                                                                              |
| REQ-37 | Journal notes per card and per reading                                                                                                          | IP Phase 25/28  | Open   |                                                                                                               |

## Learning

| REQ    | Requirement                                                                                | Source          | Status |
| ------ | ------------------------------------------------------------------------------------------ | --------------- | ------ |
| REQ-38 | `/quiz` with sources: full, major, minor, daily history                                    | IP §4, Phase 26 | Open   |
| REQ-39 | Question types: meaning→card, card→meaning, keyword→card, upright vs reversed, suit/arcana | IP Phase 26     | Open   |
| REQ-40 | Score, missed cards, review queue                                                          | IP Phase 26     | Open   |
| REQ-41 | History-based quiz unlocked only with enough unique cards                                  | IP Phase 26     | Open   |

## Settings and orientation

| REQ    | Requirement                                            | Source                            | Status | Notes                                              |
| ------ | ------------------------------------------------------ | --------------------------------- | ------ | -------------------------------------------------- |
| REQ-42 | Configurable upright-only vs upright/reversed readings | D-07 (new, approved in principle) | Open   | Package vs app ownership after the tarot-kit audit |

## Platform and release

| REQ    | Requirement                                       | Source         | Status         | Notes                                                    |
| ------ | ------------------------------------------------- | -------------- | -------------- | -------------------------------------------------------- |
| REQ-43 | Network-independent build (self-hosted fonts)     | IP Phase 21    | Met            |                                                          |
| REQ-44 | Publish `tarot-kit` with README, exports and tags | IP Phase 29    | Partly         | Published; no tags or changelog (PKG-01)                 |
| REQ-45 | Deploy the web app to Vercel                      | IP Phase 30    | Open           | D-08: preview deployment separate from public production |
| REQ-46 | Auth and cross-device sync (Supabase)             | IP Phase 27/28 | Open, deferred | D-04: local-first for now                                |
| REQ-47 | "Portfolio ready"                                 | IP Milestone E | Open           | Needs definition                                         |

## Data validation (moved to `tarot-kit`)

| REQ    | Requirement                                                                                                         | Source      | Status                                            |
| ------ | ------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------- |
| REQ-48 | Validator checks: 78 cards, duplicate IDs, EN+ZH present, keyword, meanings, description, aspects, contexts, images | IP Phase 17 | Moved: `tarot-kit/tools/python` (not re-run here) |
| REQ-49 | Generated JSON kept in sync with the TypeScript source                                                              | IP Phase 16 | Moved: CI in `tarot-kit`                          |

## Nyx character (D-09 deferred: define identity before copy work)

| REQ    | Requirement                                                       | Source | Status                              |
| ------ | ----------------------------------------------------------------- | ------ | ----------------------------------- |
| REQ-50 | Nyx observes rather than predicts; suggests rather than concludes | NYX    | Open (current copy predicts: UX-14) |
| REQ-51 | Daily Draw flow: Nyx present, slight motion, reveal, one line     | NYX    | Open                                |
| REQ-52 | Reflection prompts instead of explanations                        | NYX    | Open                                |
| REQ-53 | Repeated-pattern lines based on history                           | NYX    | Open (needs history, REQ-34)        |
| REQ-54 | Relationship evolves with use (neutral → more personal)           | NYX    | Open                                |
| REQ-55 | Visual behaviour: stillness, minimal motion, no emoji reactions   | NYX    | Partly (emoji in UI: UX-07, UX-14)  |

## Items not carried forward

| Item                                                         | Reason                                   |
| ------------------------------------------------------------ | ---------------------------------------- |
| Unused `Image` import in `/cards` (IP Known issues)          | Fixed; the file has moved                |
| `cards.generated.json` has only 3 cards (IP Known issues)    | Moved to `tarot-kit`; CI checks it there |
| Remote font `<link>` cleanup, `turbopack.root` (IP Phase 21) | Done or not needed                       |
| `packages/` monorepo layout (IP §1)                          | Superseded by D-01                       |

**Archival readiness.** With this catalogue in place, `IMPLEMENTATION_PLAN.md`
and the prompt plan can move to `docs/archive/` once you approve DOC-01. The
REQ IDs above become the reference in the master roadmap.
