# 14: Supplementary Validation (addendum)

Clarifications 9 and 10. Run on 2026-12-28 against the production build
(`next start`, port 3157) from commit `8d0076c`.

## Tooling (nothing installed or downloaded)

The audit rules forbid installing dependencies, so I used copies already on this machine:

| Tool                           | Version                                                       | Location                                                            |
| ------------------------------ | ------------------------------------------------------------- | ------------------------------------------------------------------- |
| Playwright (`playwright-core`) | 1.66.0                                                        | An existing `node_modules` in another local project (read-only use) |
| Chromium                       | Playwright cache build 1259                                   | `~/Library/Caches/ms-playwright`                                    |
| axe-core                       | **4.7.0** (2023, outdated; rules newer than that are missing) | An existing local `node_modules`                                    |

Scripts were run from the session scratchpad. Raw results are in
`evidence/playwright-results.json`. Screenshots (downsized) are
`evidence/m-daily.png`, `m-dialog.png`, `m-dialog-swiped.png` and `m-cards.png`.

**Emulation:** Playwright `iPhone 13` profile (390×664 CSS viewport, DPR 3, `isMobile`,
`hasTouch`, mobile UA), `Asia/Singapore` timezone. Performance runs added
4× CPU throttling and about 1.6 Mbps / 150 ms network emulation.

## 1. Reproduction of suspected defects (DAT-02)

### Multi-tab double draw: **reproduced**

| Step                                                                         | Observation                                                                           |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Open `/en/daily` in tab A and tab B (one browser context, so shared storage) | Both show 78 face-down cards                                                          |
| Draw in A                                                                    | A shows **Five of Pentacles**                                                         |
| Focus B (fires `visibilitychange` and `focus`)                               | B **still shows 78 cards**                                                            |
| Draw in B                                                                    | B shows **Ten of Wands**                                                              |
| Inspect `localStorage`                                                       | `daily-draw` = ten-of-wands; history has **one** record for 2026-12-28 = ten-of-wands |
| Reload A                                                                     | A now shows **Ten of Wands**                                                          |

Result: the user saw two different cards for the same day, and the first was
silently replaced. **DAT-02 multi-tab is confirmed** (was: analysis).

### Midnight rollover with the page open: **reproduced**

Playwright `clock.setFixedTime` (timers keep running), timezone `Asia/Singapore`:

| Step                                                                           | Observation                                                                                                       |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Load at 2026-12-28 23:58 local and draw                                        | History: one record dated 2026-12-28 (nine-of-swords)                                                             |
| Move the clock to 2026-12-29 00:05, fire `visibilitychange`/`focus`, no reload | **0 deck cards; "View details" still shown.** Yesterday's card is still presented and today's draw is unavailable |
| Reload                                                                         | 78 deck cards shown; no dialog (correct)                                                                          |

Result: **DAT-02 midnight is confirmed.** The lock is evaluated only on mount.

### Timezone travel: **observed (behaves as designed, but needs a policy)**

Draw at 2026-12-28 12:00 in `America/Los_Angeles`. One hour later on the same
storage with timezone `Asia/Tokyo` (local date 2026-12-29), the deck is available
again (78 cards). Travelling east can give two draws within about an hour;
travelling west can block the next draw for longer than 24 h. This follows from
the local-calendar-date model (`getTodayKey`, `storage.ts:25-29`). It is not a
bug, but D-10 needs an explicit policy (see §5).

## 2. Mobile layout and touch (390×664)

| Check                                   | Result                                                                                                                                                           | Evidence                                   |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Scope controls                          | Wrap onto **two rows** (Full Deck, Major Arcana / Minor Arcana, Shuffle)                                                                                         | `dailyLayout.scopeButtons`; `m-daily.png`  |
| First card row                          | Starts at y = 351 px. About 1.3 rows (≈8 of 78 cards) are visible above the fold                                                                                 | `m-daily.png`                              |
| Card size                               | 54×95 px tap targets (well above the 44 px minimum)                                                                                                              |                                            |
| Page height                             | 1,922 px for the deck                                                                                                                                            |                                            |
| Bottom nav                              | 66 px fixed at y = 598; `padding-bottom: 0`, so **no safe-area inset** (Chromium emulation does not render a home indicator, so the overlap itself was not seen) | UX-09                                      |
| Tap a face-down card                    | Opens the result **immediately** (no confirm or reveal); the draw is consumed                                                                                    | Confirms UX-04 / D-10 gap                  |
| Dialog on phone                         | Bottom sheet with a rounded top; image and text **side by side** in a 390 px sheet, so the description column is narrow (about 6 words per line)                 | `m-dialog.png` (new: UX-18)                |
| Reversed rendering                      | Ten of Swords reversed is rotated 180°                                                                                                                           | `m-dialog.png`; FE-09 now verified         |
| Swipe left in dialog (CDP touch events) | Section moves Meaning → Aspects                                                                                                                                  | `afterSwipeSection`; `m-dialog-swiped.png` |
| Library at 390 px                       | Two columns; images load lazily                                                                                                                                  | `m-cards.png`                              |
| Language switch                         | `/en/cards` → `/zh/cards`, cookie `arcana-nyx-lang=zh` set; FE-03 now verified                                                                                   |                                            |
| Scope change and shuffle                | Major → 22 cards; Shuffle keeps 22; FE-11 now verified                                                                                                           |                                            |

Limitation: these are emulated touch events in Chromium, not a physical device
or WebKit (iOS Safari). Momentum scrolling, the safe area and the real
tap-versus-scroll threshold need a real-device check.

## 3. Accessibility

**axe-core 4.7.0 (mobile profile):**

| Page / state            | Violations                                                                                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/en/daily` (deck)      | none                                                                                                                                                                                                    |
| `/en/daily` dialog open | **aria-dialog-name** (serious, 1); **color-contrast** (serious, 3 nodes: "Keyword" caption, inactive tabs); **scrollable-region-focusable** (serious, 1: dialog content region not keyboard-scrollable) |
| `/en/daily` after draw  | color-contrast (serious, 1); heading-order (moderate, 1: h5 after h1)                                                                                                                                   |
| `/en/cards`             | none                                                                                                                                                                                                    |
| `/zh`                   | none                                                                                                                                                                                                    |

**Keyboard (430×900 desktop context):** 7 Tab presses reach the first card,
and Enter draws and opens the dialog with focus inside it. After closing with
Escape, **focus returns to `<body>`**, because the triggering card button is
removed from the DOM. Keyboard and screen-reader users lose their place
(new: UX-16).

**Not done:** VoiceOver or TalkBack, 200% zoom or text-spacing tests, a full
WCAG audit.

## 4. Performance (mobile emulation, 4× CPU, about 1.6 Mbps / 150 ms)

| Route       | TTFB\* | FCP    | LCP          | CLS | Long-task excess (≈TBT) | Load event | JS transferred | JS heap |
| ----------- | ------ | ------ | ------------ | --- | ----------------------- | ---------- | -------------- | ------- |
| `/en`       | 151 ms | 560 ms | 560 ms       | 0   | 10 ms                   | 2,839 ms   | 411 KB         | 10.0 MB |
| `/en/daily` | 151 ms | 584 ms | 584 ms       | 0   | 29 ms                   | 2,945 ms   | 560 KB         | 11.2 MB |
| `/en/cards` | 151 ms | 600 ms | **2,420 ms** | 0   | 37 ms                   | 4,633 ms   | 411 KB         | 14.3 MB |

\* TTFB is localhost plus emulated latency, so it does not represent a CDN.

- **Tap → dialog visible** on `/en/daily` (4× CPU): **180 ms**.
- **Interpretation:** SSG gives a fast first paint. CLS is zero everywhere. Main-thread blocking is low. The main costs are bytes (411–560 KB of JS, of which the card data is about 152 KB gzip; see ARC-01) and the Library LCP (2.4 s, driven by card images over a slow network).
- **Not measured:** INP on a real device, Lighthouse scores, frame rate during scroll, low-end Android.

## 5. D-10 clarifications (daily draw rules)

Facts established, and points that need your decision:

| Topic                     | Current behaviour (verified)                                                                                                                                                              | Point to decide                                                                                                        |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| What consumes the draw    | Tapping a face-down card (immediately)                                                                                                                                                    | D-10 approved: **explicit confirm and reveal** consumes it; a first tap only selects                                   |
| Day boundary              | Device local calendar date, at local midnight                                                                                                                                             | Keep local midnight? (Recommended.) Alternatives: a fixed home timezone, or a rolling 24 h                             |
| Timezone change           | Eastward travel can give an extra draw; westward can delay one                                                                                                                            | Accept as a property of local-day semantics (recommended, documented in the UI), or record the timezone with each draw |
| Device clock changes      | Changing the clock allows redraws                                                                                                                                                         | Not preventable client-side. Accept (personal app)                                                                     |
| Page open across midnight | Shows yesterday's card until reload (defect)                                                                                                                                              | Re-check on `visibilitychange`/`focus` and on a timer at the next midnight                                             |
| Multiple tabs             | Each tab can draw; last writer wins (defect)                                                                                                                                              | Re-check storage before consuming; listen for the `storage` event; optionally a `BroadcastChannel`                     |
| Storage scope             | One browser profile on one device; `localStorage` about 5 MB per origin; private windows discard on close; Safari may evict script-written storage after 7 days without interaction (ITP) | State in the UI that history is per device and per browser; offer export later (D-04)                                  |
| Data loss                 | Clearing site data removes history                                                                                                                                                        | Same as above                                                                                                          |

## 6. Remaining validation limitations

- No physical iOS or Android device and no WebKit engine. Chromium mobile emulation only.
- axe-core is version 4.7.0 (outdated). Rerun with a current axe and Lighthouse once tooling may be installed.
- I did not test assistive technologies such as screen readers.
- Performance is from local emulation, not field data.
- `tarot-kit` repository tests and the validator were not run (left to the tarot-kit audit).
