# 04: UI/UX Audit

**Method.** Code review plus inspection of the production build (`next start`)
in Chrome. **Limitation:** the Chrome window could not be made narrower than
606 px, so the viewport was 1920 px. The app renders inside a fixed 430 px
column, so the column layout matches a phone, but MUI `sm` behaviour (the
full-screen bottom-sheet dialog) was **not** seen. Touch and swipe were not tested.

## Scorecard

| Area                            | Score | Evidence                                                                                                                               |
| ------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Visual identity                 | 4     | Coherent dark "night" palette (violet `#8B7CF6`, gold `#F2D38B`), Cinzel display type, custom logo and card back, gradient hairlines   |
| Consistency                     | 3     | Scope selector uses Buttons; library filter uses ToggleButtonGroup; colours are inline outside the theme                               |
| Navigation / IA                 | 3     | Two-tab bottom nav, logo goes home; no Home tab; history is a dead end                                                                 |
| Responsive / mobile             | 3     | Mobile-first 430 px column; no safe-area inset; Shuffle wraps onto its own line; very long pages                                       |
| Accessibility                   | 3     | Good intent (hidden face-down identities, focus rings, reduced motion, `lang`); dialog unnamed, tabs without panels, low-contrast text |
| Loading / empty / error states  | 2     | Empty history state exists; Daily hides content until mounted; no error UI                                                             |
| Interaction feedback and motion | 2     | Hover lift only; no shuffle, draw or reveal feedback                                                                                   |
| Reading experience              | 3     | Rich content, tabbed sections, chips; long text; no guidance voice                                                                     |
| Onboarding                      | 1     | None                                                                                                                                   |

## Existing user journeys (observed)

1. **Daily Draw (first draw of the day).** Header, title and subtitle, then four
   pill buttons (Full Deck · Major Arcana · Minor Arcana · Shuffle). At the
   430 px column, **Shuffle wraps to a second row** (observed), so `ml: auto`
   (`DeckScopeSelector.tsx:45`) has no effect. Then a hint and a 6 × 13 grid of
   identical violet card backs (each about 59 × 103 px, pitch 109 px). The page
   is **2,028 px tall**. Tapping a card opens the details dialog straight away:
   no flip, no pause, no transition from the card that was tapped.
2. **Daily Draw (return).** The dialog reopens automatically on every visit that
   day. Behind it: a "View details" button, the card image at full column width
   with keyword, description and meaning, then history.
3. **Library.** Two-column grid of 78 cards, 15,439 px of scroll. Filter pills
   at the top scroll away; there is no sticky filter, search or suit jump.
4. **Card details dialog.** Upright/Reversed tabs at the top. The content is in
   three bottom tabs (🌙 Meaning, ✨ Aspects, 🌟 Contexts), with swipe on touch.
   Content is clear and well spaced; chips split on `/` work well for scanning.

## Tarot deck interaction (specific review)

| Aspect                    | Current state                                                              | Gap                                                                                                                                         |
| ------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Ribbon spread layout      | **Not implemented.** Flat grid (`DailyDeckGrid.tsx:28-36`)                 | The plan describes a "fanned/stacked layout", "horizontal scroll deck" or "grouped rows"                                                    |
| Card overlap and layering | None. Cards are separate grid cells                                        | A ribbon needs negative spacing, z-ordering and a hover or focus raise                                                                      |
| Card back presentation    | Custom art, but 2:3 art cropped into a 300:527 frame (`object-fit: cover`) | Match the art to the face ratio, or render the frame at 2:3                                                                                 |
| Shuffle animation         | None; order changes instantly                                              | No feedback that anything happened (UX-04)                                                                                                  |
| Selection feedback        | `translateY(-4px)` plus a stronger glow on hover; focus ring               | No pressed state; on touch there is no hover, so no feedback before the dialog                                                              |
| Reveal                    | Dialog opens immediately                                                   | The prompt plan recommended about 400 ms. The Nyx guide asks for "stillness, minimal motion, controlled timing", so a slow, quiet flip fits |
| Drawn / remaining counts  | "78 cards available" only                                                  | No drawn count; meaningful only once multi-card draws exist (DOM-02)                                                                        |
| Touch / mobile            | Large tap targets (about 59 × 103); the whole grid is in the scroll        | Accidental taps while scrolling instantly consume the daily draw: there is **no confirm or undo** (UX-04)                                   |
| Continuity between stages | Deck → dialog → summary page                                               | The chosen card never visibly moves or flips; the deck disappears                                                                           |

**UX-04 recommendation:** decide the layout first (D-05). A ribbon of
overlapping backs (horizontal scroll, about 20 px reveal per card, raised on
focus or hover) fits 78 cards into one screen height and feels like a real
spread. Add a two-step pick (tap to raise or select, tap again or press
"Reveal" to draw) so a scroll tap can't use up the day's draw. Animate only
`transform` and `opacity`, and respect `prefers-reduced-motion` as the existing
code already does.

## Usability issues

| ID    | Issue                                                                                                                                                                          | Evidence                                                  | Recommendation                                                                    |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- | --------------------------------------------------------------------------------- |
| UX-04 | Deck interaction lacks ribbon, animation, two-step selection and correct card-back proportions                                                                                 | Above                                                     | See above; D-05                                                                   |
| UX-05 | Library is 15k px long with no search, sticky filter, prev/next or deep link                                                                                                   | Measured page height; `/en/cards/the-fool` → 404          | Sticky filter bar; suit section headers; dialog prev/next; `/cards/[id]`          |
| UX-06 | Changing Upright/Reversed resets the section tab to Meaning                                                                                                                    | `CardDetailsDialog.tsx:132` key includes `orientationTab` | Key by `card.id` only, or lift `activeStep` up                                    |
| UX-09 | Bottom nav has no Home; no `env(safe-area-inset-bottom)` (iPhone home indicator overlaps); `minHeight: 100vh` (mobile URL-bar jump)                                            | `BottomNav.tsx:42-70`, `layout.tsx:48,59`                 | Add padding-bottom for the safe area; use `100dvh`; decide whether Home is needed |
| UX-11 | The drawn orientation is not marked in the dialog: after switching to the other tab, nothing says which one was drawn                                                          | `CardDetailsDialog.tsx:104-128`                           | Mark the drawn orientation (dot or "Drawn" label) in Daily mode                   |
| UX-12 | The daily dialog reopens automatically on every visit that day                                                                                                                 | `DailyView.tsx:64`                                        | Auto-open only right after drawing; on return show the summary                    |
| UX-13 | History rows are not interactive and show raw ISO dates (`2026-12-28`)                                                                                                         | `DailyHistoryPanel.tsx:65-67`                             | Localised dates (`Intl.DateTimeFormat`); tap to open that card                    |
| UX-14 | Copy and tone: "Let the cards whisper what today may hold" / "告訴你今天將發生什麼" predicts the future, which contradicts the Nyx principle "Nyx does not predict the future" | `glossary.ts:121,200`; `NYX_CHARACTER_GUIDE.md`           | Rewrite with the Nyx voice (D-09)                                                 |

## Visual inconsistencies

- The scope selector uses outlined/contained `Button`s; the library filter uses the themed `ToggleButtonGroup`. Same concept, different components and selected style.
- Heading fonts: Latin headings use Cinzel. Chinese headings (for example 每日抽牌) fall back through Cinzel → Georgia → the system CJK font, because `--font-chinese` and `--font-chinese-display` are only applied to the brand name, home title and bottom nav (UX-10). The theme `caption` style (uppercase, 0.08em tracking) is applied to CJK text too.
- Emoji used as icons (🌙 ✨ 🌟 💕 💼 👥) next to custom gold and violet art. They render differently per OS and conflict with the "no emoji reactions" guidance in the Nyx guide.
- Rider-Waite faces show English titles ("THE HIGH PRIESTESS") in Chinese mode. This is inherent to the art; acceptable, but worth noting.
- Dialog radius is 4 (MUI spacing). The theme shape radius is 18. Tiles use radius 0.5–1.25. Consider one card-radius token.

## Accessibility issues

| ID    | Issue                                                                                                                                                                                                                                                                              | Evidence                                                               | Fix                                                                                                                                                 |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| UX-01 | **Dialog has no accessible name.** `aria-labelledby="_r_5_"` points to an element that does not exist (verified in the DOM). There are no `role=tabpanel` elements and tabs have `aria-controls=null` (verified). Heading levels jump to h5/h6 in the dialog and the Daily summary | Browser DOM inspection; `CardDetailsDialog.tsx`, `CardDetailsTabs.tsx` | Add a `DialogTitle` (card name, `id` wired up); give `Tab`s `id`/`aria-controls` and wrap content in `role="tabpanel"`; use `component="h2"`/`"h3"` |
| UX-02 | `text.disabled` `#555163` on `#090B14` = **2.56:1** (WCAG AA needs 4.5:1), used for meaningful text: the "Keyword" label (`ImageDescriptionSection.tsx:87`), inactive section tab labels (`CardDetailsTabs.tsx:137`) and the inactive EN/中文 label (`AppNavbar.tsx:137,157`)      | Computed from theme values                                             | Use `text.secondary` (9.72:1), or raise disabled to at least `#8A869A`                                                                              |
| UX-03 | Scope buttons have no `aria-pressed` / toggle semantics (verified `null`)                                                                                                                                                                                                          | `DeckScopeSelector.tsx:30-38`                                          | Use `ToggleButtonGroup` as the library does                                                                                                         |
| UX-07 | Emoji in tab labels are read aloud ("crescent moon Meaning")                                                                                                                                                                                                                       | `glossary.ts:141,216`                                                  | Move the icon into a decorative `icon` prop with `aria-hidden`                                                                                      |
| UX-15 | Language switch is a `Switch` labelled "Use Chinese" / "使用中文". The control works, but its meaning is less clear than a two-option segmented control; the EN/中文 text labels are not linked to it                                                                              | `AppNavbar.tsx:126-163`                                                | Use a `ToggleButtonGroup` with `lang` attributes on each option                                                                                     |
| Good  | Face-down cards hide their identity (`aria-label="Face-down card n of N"`); images inside labelled buttons have `alt=""`; `focus-visible` rings; `prefers-reduced-motion` respected; `<html lang="zh-Hant">`; bilingual 404 with `lang` per section                                |                                                                        | Keep                                                                                                                                                |

## Responsive design

- The 430 px max-width column is centred, and on desktop it shows a narrow app
  with large empty sides. This is intentional "phone-in-desktop" framing. If
  desktop matters, consider a wider library grid (3–4 columns) above 600 px.
- In the dialog, the `isFullScreen` bottom sheet is capped at 88vh with a
  `28px 28px 0 0` radius. **Not observed** (see limitation).
- Six columns of card backs at 320 px width gives about 45 px-wide cards. That
  is still tappable, but small.

## Loading, empty and error states

- Daily renders nothing below the header until `localStorage` has been read
  (`DailyView.tsx:48-50`). This avoids a flash, but on a slow device the page
  is briefly blank. A skeleton deck would be better.
- History has an empty state. The library has no empty state (filters can't be empty).
- There is no error boundary. A runtime error shows Next's default error page (OPS-04).

## Design system recommendations (proportionate)

1. **Tokens in the theme, not inline:** `palette.suit.{major,wands,cups,swords,pentacles}`, `palette.orientation.{upright,reversed}`, `palette.focus`, `shape.card`, `shadows.cardGlow`, and a `hairlineGradient` mixin. That is about 30 lines; it removes about 15 duplicated literals.
2. **Shared primitives:** `PillToggleGroup` (scope and filter), `MeaningChipsSection` (aspects and contexts), `SectionHeading`, and `CardBack` (correct ratio).
3. **Typography by language:** set `:lang(zh-Hant)` font stacks in `fonts.css` (body → `--font-chinese`, headings → `--font-chinese-display`), and disable uppercase and letter-spacing for CJK captions.
4. **Motion spec:** one duration and easing scale (for example 160/240/400 ms, `cubic-bezier(.2,.7,.2,1)`), used for hover lift, shuffle and reveal, always gated on `prefers-reduced-motion`.
5. **Voice:** a short copy guide derived from `NYX_CHARACTER_GUIDE.md` (observe, don't predict; fragments; leave space) applied to all UI strings.
