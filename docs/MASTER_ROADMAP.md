# Master Development Roadmap: Arcana Nyx and tarot-kit

**Status:** active plan. Created 2026-12-28. Last updated 2026-12-29, night. **Done:** B-AN-01, B-AN-02, MD-13, B-AN-03, B-TK-02, and both documentation baselines. **Merged, not released:** B-TK-01. **In review:** R1 release candidate (tarot-kit PR #4) and B-AN-04 (PR #7). MD-15 approved.
**Scope:** `arcana-nyx` (app) and `tarot-kit` (packages `@cometpisces/tarot-kit` and `@cometpisces/tarot-kit-images`).
**Authority:** the single maintained roadmap and progress log for both repositories (confirmed 2026-12-29). Batch results, commits, PRs, package releases and deployments are recorded here; tarot-kit keeps no separate tracker. The 19 audit reports stay unchanged as point-in-time records.

> **Nothing in this roadmap is approved for implementation.** Interim decisions
> show agreement with a direction only. Each batch needs your explicit approval.
> Commits, pushes, tags, package publication and deployment each need their own
> explicit go-ahead at the time (§9.4).

**Evidence sources and ID prefixes**

| Prefix                       | Source                                                                                                          |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `AN:XXX-nn`                  | Arcana Nyx findings: 07 Findings Register, as amended by 10 Addendum (both kept locally, not published; §14.4)  |
| `R0.1`…`R5.6`                | Arcana Nyx original roadmap items: [08](audit/08_DEVELOPMENT_ROADMAP.md) (superseded by this document)          |
| `REQ-01`…`REQ-55`            | Preserved requirements: [13](audit/13_REQUIREMENTS_FROM_IMPLEMENTATION_PLAN.md)                                 |
| `FE-nn`                      | Feature inventory: [02](audit/02_FEATURE_INVENTORY.md)                                                          |
| `D-nn`, `D-nna`              | Arcana Nyx decisions: 09, 10 §1, §5 (kept locally, not published; §14.4)                                        |
| `TK-0xx`                     | tarot-kit package findings: `tarot-kit/docs/audit/AUDIT_REPORT.md` (kept locally, not published; §14.4)         |
| `TK-1xx`                     | Integration findings: `tarot-kit/docs/audit/INTEGRATION_REVIEW.md`                                              |
| `WI-nn`, `DEC-nn`            | tarot-kit work items and decisions: `tarot-kit/docs/audit/DEVELOPMENT_ROADMAP.md` (superseded by this document) |
| `MW-nnn`, `MD-nn`, `B-xx-nn` | **New in this document:** master work items, master decisions and implementation batches                        |
| SEC-01 advisory detail       | [11](audit/11_SEC-01_ADVISORY_ANALYSIS.md)                                                                      |
| Validation and reproductions | [14](audit/14_SUPPLEMENTARY_VALIDATION.md), `audit/evidence/`                                                   |

Effort scale (one developer who knows the code, tests and docs included):
**XS** < 2 h · **S** ≤ 1 day · **M** 2–4 days · **L** 1–2 weeks · **XL** > 2 weeks.

---

## Contents

1. [Executive summary](#1-executive-summary)
2. [Consolidated current state](#2-consolidated-current-state)
3. [Architectural direction](#3-architectural-direction)
4. [Responsibility matrix](#4-responsibility-matrix)
5. [Reconciled findings and conflicting recommendations](#5-reconciled-findings-and-conflicting-recommendations)
6. [Consolidated work register](#6-consolidated-work-register)
7. [Dependency-aware development roadmap](#7-dependency-aware-development-roadmap)
8. [Implementation batches](#8-implementation-batches)
9. [Package release and application adoption strategy](#9-package-release-and-application-adoption-strategy)
10. [Testing and technical release readiness](#10-testing-and-technical-release-readiness)
11. [Decision and approval register](#11-decision-and-approval-register)
12. [Deferred and rejected recommendations](#12-deferred-and-rejected-recommendations)
13. [Outstanding technical investigations](#13-outstanding-technical-investigations)
14. [Progress tracking](#14-progress-tracking)

---

## 1. Executive summary

**Overall.** Both codebases are small, typed and mostly correct. Neither needs restructuring. The work is hardening, then extending.

- **Arcana Nyx** is an early MVP: Daily Draw and Card Library, in English and Traditional Chinese, with all existing checks passing. It has one critical dependency risk (AN:SEC-01, Next.js 16.2.4 with 38 Next.js advisories). Its Daily Draw lock has two reproduced defects (AN:DAT-02: multi-tab overwrite, midnight rollover). A single tap consumes the draw, against D-10. It has six confirmed accessibility defects. It has never been deployed.
- **tarot-kit** has a complete, consistent 78-card bilingual dataset and 78 images, and its integration with the app is correct. It has three small verified API defects (TK-001, TK-005, TK-006), shared mutable data (TK-002), no deck-state model (TK-003) and an unverified, manual release process (TK-016).

**Approach.**

1. **Two independent tracks run in parallel.** The app track (security, accessibility, Daily Draw reliability) needs no package release. The package track (correctness patch, release checks) needs no app decision.
2. **Package first, not package everything.** tarot-kit gains only what the app already re-implements (constants, guards, phrase splitting) or what correctness requires (input contracts, immutable data, deck state). Product policy, persistence, layout and copy stay in the app.
3. **Three planned package releases:** 0.3.1 / 0.2.2 (patch: defects, docs, data corrections), 0.4.0 (API hardening), 0.5.0 (deck state). Each needs your publication approval and is adopted by the app after release.
4. **Daily Draw is rebuilt on a versioned, ID-only persistence contract** before the ribbon spread and before any history or spread work.
5. **Licensing and provenance matters are deferred** (§12.1). They are not prerequisites for any work item in this roadmap.

**Recommended first batch:** **B-AN-01, Next.js security remediation** (MW-001). It is P0, app-only, about a day of work, and blocks nothing else. B-TK-01 (package correctness patch) can start in parallel once you settle MD-01 (§11.2).

---

## 2. Consolidated current state

Detailed evidence stays in the reports. This is the reconciled position as of 2026-12-28 (arcana-nyx `8d0076c`, tarot-kit `ed54fcc`).

### 2.1 Arcana Nyx

| Area              | State                                                                                                                                                                                                                                                                                                                                                                                   | Source                             |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Features          | 44 inventoried: 15 complete and verified, 2 unverified, 3 partial, 3 defective, 12 planned, 4 missing requirement, 5 candidate                                                                                                                                                                                                                                                          | 02, 10 §2                          |
| Requirements      | REQ-01…55: Daily Draw mostly met. Open: REQ-02 ribbon, REQ-10 shuffle animation, REQ-21 reveal. REQ-12 partial (DAT-02). Spreads, history, journal, quiz and Nyx (REQ-30…55) not started                                                                                                                                                                                                | 13                                 |
| Code quality      | Sound TypeScript, Next.js App Router, MUI. `pnpm check` passes. 3 test files, 20 tests. No component or E2E tests (AN:TST-01)                                                                                                                                                                                                                                                           | 03, 05, TK INTEGRATION §13         |
| Security          | **Resolved 2026-12-29 (B-AN-01):** `next` 16.5.3 in production; `pnpm audit --prod` 0. Audit baseline was `next@16.2.4` with 53 unique advisories (38 in `next`). Dev-only tooling advisories remain (MW-002)                                                                                                                                                                           | 11                                 |
| Persistence       | `localStorage`, unversioned, stores whole card objects, orientation not validated (AN:DAT-01, TK-102). Multi-tab and midnight defects **reproduced** (AN:DAT-02)                                                                                                                                                                                                                        | 14 §1                              |
| Interaction       | Flat 6×13 grid. One tap consumes the draw (contradicts D-10). No ribbon, shuffle or reveal animation (AN:UX-04)                                                                                                                                                                                                                                                                         | 04, 14 §2                          |
| Accessibility     | **Resolved 2026-12-29 (B-AN-02, `992e0a1`, deployed):** axe 4.14 reports 0 serious or critical violations in EN and ZH, in production. Audit baseline was axe 4.7.0: unnamed dialog, contrast (3 nodes), keyboard-inaccessible scroll region, heading order, lost focus, tabs without tabpanels                                                                                         | 14 §3; AN:UX-01/02/16/17           |
| Performance       | SSG, CLS 0, low blocking. 411–560 KB JS per route, of which card data is about 152 KB gzip. Library LCP 2.4 s under throttling (images)                                                                                                                                                                                                                                                 | 14 §4; AN:ARC-01                   |
| Data errors (pkg) | Three confirmed: Death has Judgement's contexts (AN:CNT-04), Emperor garbled character (AN:CNT-05), Queen of Wands foreign phrase (AN:CNT-06)                                                                                                                                                                                                                                           | 12 §5                              |
| Deployment        | **Corrected 2026-12-29:** the audit's "never deployed" (AN:OPS-01) is wrong. A Vercel GitHub integration deploys every push to `main` to **public production** (`arcana-nyx.vercel.app`, live; ran `8d0076c` with Next.js 16.2.4 until 2026-12-29, now `f2bf82b` with 16.5.3) and every branch push to an SSO-protected preview. Production deployments date back to 2026-06. See MD-14 | GitHub deployments API; HTTP check |
| Docs              | `IMPLEMENTATION_PLAN.md` and the prompt plan are stale; their valid requirements are preserved as REQ-01…55                                                                                                                                                                                                                                                                             | AN:DOC-01; 13                      |

### 2.2 tarot-kit

| Area             | State                                                                                                                                                                          | Source        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------- |
| Packages         | `tarot-kit` 0.3.0 (dataset + 14 helpers), `tarot-kit-images` 0.2.1 (78 PNG, 300×527, id→file map). ESM-only, no runtime dependencies. Published artefacts identical to source  | AUDIT §1, §11 |
| Data             | 78 unique ids, 22 + 56, all fields in EN and ZH, image for every card. Fisher–Yates shuffle verified unbiased (sampled)                                                        | AUDIT §7–8    |
| Verified defects | TK-001 invalid draw counts (−2 → 76 cards). TK-005 no `default` export condition (`require` fails). TK-006 prototype keys pass `hasImage`. TK-002 shared mutable dataset       | AUDIT §15     |
| Gaps             | No deck state (TK-003). No injectable RNG or reversal option (TK-004). No runtime constants or guards (TK-009). Inconsistent signatures (TK-007)                               | AUDIT §15     |
| Tests            | 11 tests (kit only). No tests for images, invalid input, export surface or the packed artefact (TK-018). Python validator duplicates Vitest and checks a derived file (TK-017) | AUDIT §13     |
| Release          | Manual publish. No tags, changelog or artefact checks (TK-016)                                                                                                                 | AUDIT §11     |
| Maturity         | 3/5 for both packages                                                                                                                                                          | AUDIT §14     |

### 2.3 Integration

The app consumes the published packages correctly (no incorrect API use). Weak points: daily restore trusts stored card objects (TK-102), no contract test (TK-101), small duplications of domain enums and phrase splitting (TK-103…107), and Home imports the whole dataset to print three counts (TK-105, AN:ARC-01). The app uses shuffle mode 1 correctly. Mode 2 is not yet needed (TK-110).

---

## 3. Architectural direction

Status: **proposed planning direction**, consistent with D-01 (approved in principle). Not implementation approval.

| Topic              | Direction                                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repositories       | Keep `arcana-nyx` and `tarot-kit` separate. No monorepo.                                                                                                    |
| Packages           | Keep exactly two packages. No new packages, no subpath restructuring without measured need (D-11, MD-06).                                                   |
| Consumption        | The app consumes **published** npm versions on `main`. Local linking is for development only and is never committed (MW-029).                               |
| Module format      | **ESM-only**, plus a `default` export condition and a `./package.json` export. No CommonJS build (MD-02).                                                   |
| Data               | Canonical card data is deep-frozen at runtime and typed `readonly` (MD-03).                                                                                 |
| Domain rules       | One source of truth in tarot-kit for card ids, enums, guards, phrase format, shuffle, draw and deck state. The app decides **when** operations are allowed. |
| Persistence        | App-owned, local-first, versioned, ID-only records (D-04; MD-08).                                                                                           |
| Framework coupling | tarot-kit stays framework-free and has no runtime dependencies.                                                                                             |
| Hosting            | Vercel, preview separate from public production (D-08). Each needs separate approval.                                                                       |

---

## 4. Responsibility matrix

Consolidates AN 15 §4 and TK INTEGRATION §8. **Current** is today's owner; **Target** is the recommended owner.

| Responsibility                                                                         | Current               | Target                 | Notes / work item                                                           |
| -------------------------------------------------------------------------------------- | --------------------- | ---------------------- | --------------------------------------------------------------------------- |
| Card model, ids, types                                                                 | tarot-kit             | **tarot-kit**          | Id stability documented (MW-026)                                            |
| Canonical card data (EN/ZH interpretations)                                            | tarot-kit             | **tarot-kit**          | Frozen (MW-032). Targeted corrections only (MW-027)                         |
| Domain constants (suits, arcana, scopes, orientations, languages, aspect/context keys) | app re-declares       | **tarot-kit**          | MW-030 → MW-041                                                             |
| Type guards (`isCardOrientation`, `isDeckScope`, …)                                    | app re-declares       | **tarot-kit**          | MW-030                                                                      |
| Phrase splitting (`/` format)                                                          | app ×2                | **tarot-kit**          | MW-031 (`getPhrases`)                                                       |
| Localisation accessor                                                                  | tarot-kit (mixed use) | **tarot-kit**          | App uses one convention (MW-040)                                            |
| Deck construction and scope filtering                                                  | tarot-kit             | **tarot-kit**          | `getDeck` options (MW-033)                                                  |
| Shuffle, draw, orientation                                                             | tarot-kit             | **tarot-kit**          | Input contract (MW-020); RNG and reversal options (MW-034)                  |
| Deck-state primitives (drawn/remaining, both shuffle modes, records)                   | none                  | **tarot-kit**          | MW-045                                                                      |
| Spread templates (position sets, labels, layout)                                       | none                  | **app first**          | Extract to the package only if stable and reused (§12.2)                    |
| Reading record schema                                                                  | none                  | **app**                | Persistence is product policy. Deck records (MW-045) cover the generic part |
| Image assets, id→file map, lookup                                                      | images                | **tarot-kit-images**   | Own-property lookup (MW-021)                                                |
| Image metadata and integrity checks                                                    | kit test only         | **tarot-kit-images**   | Tests in the images package (MW-021, MW-023)                                |
| Image URL prefix and serving strategy                                                  | app ×2                | **app**                | One constant (MW-040)                                                       |
| Card back art, branding, theme                                                         | app                   | **app**                |                                                                             |
| Pages, navigation, user journeys                                                       | app                   | **app**                |                                                                             |
| Ribbon spread rendering, selection, reveal, animation                                  | app (grid)            | **app**                | MW-060                                                                      |
| Daily Draw rules (one per day, day boundary, confirm consumes)                         | app                   | **app**                | MW-005…008                                                                  |
| User preferences (reversals on/off, language, defaults)                                | app (language only)   | **app**                | MW-042                                                                      |
| Persistence, migration, multi-tab coordination                                         | app                   | **app**                | MW-005, MW-006                                                              |
| Reading history, journalling, prompts                                                  | none                  | **app**                | Phase 5–6                                                                   |
| Nyx character                                                                          | none                  | **app**                | After D-09                                                                  |
| UI labels (`glossary.ts`)                                                              | app                   | **app**                | Product copy, not domain data                                               |
| Dataset validation                                                                     | kit Vitest + Python   | **tarot-kit (Vitest)** | MW-028                                                                      |
| Package release, changelog, tags, artefact checks                                      | manual                | **tarot-kit**          | MW-024, MW-025                                                              |
| Consumer contract test, link guard                                                     | none                  | **app**                | MW-009, MW-029                                                              |
| Deployment and infrastructure                                                          | none                  | **app**                | Phase 4                                                                     |

Nothing moves between the two packages. Nothing is extracted from the app into tarot-kit except the small duplications that new package exports replace.

---

## 5. Reconciled findings and conflicting recommendations

### 5.1 Overlapping findings (merged)

Per AN 15 §2, the earliest ID is canonical. Aliases are listed and closed by the same master work item.

| Canonical    | Aliases                       | Topic                                 | Master item       |
| ------------ | ----------------------------- | ------------------------------------- | ----------------- |
| AN:DOM-01    | TK-001                        | Invalid draw counts                   | MW-020            |
| AN:DOM-03    | TK-002                        | Mutable canonical data                | MW-032            |
| AN:DOM-02    | TK-003, TK-110 (future), R1.2 | Deck state, both shuffle modes        | MW-045            |
| AN:DOM-04    | TK-004, REQ-42                | Configurable reversals, RNG           | MW-034, MW-042    |
| AN:DAT-01    | TK-102, REQ-35, WI-09         | Versioned, ID-only, validated storage | MW-005            |
| AN:TST-02    | TK-101, WI-11                 | Consumer contract test                | MW-009            |
| AN:PKG-01    | TK-016, REQ-44, R2.4, WI-13   | Release workflow                      | MW-025            |
| AN:PKG-02    | WI-15                         | Local co-development and link guard   | MW-029            |
| AN:ARC-04    | TK-106                        | Mixed localisation access             | MW-040            |
| AN:ARC-01    | TK-013, TK-105 (Home)         | Client bundle and dataset import      | MW-050, MW-051    |
| AN:PKG-03    | TK-014                        | Image size and formats                | MW-052            |
| AN:CNT-02    | TK-011 (data part), WI-14     | EN/ZH phrase-count differences        | MW-089 (deferred) |
| AN:CNT-01    | TK-012, D-02 = DEC-01         | Content provenance and licence        | Deferred §12.1    |
| D-06         | DEC-06 (semantics part)       | Shuffle modes                         | MW-045            |
| D-07 / D-07a | DEC-07b (TK reference)        | Orientation ownership                 | MD-07             |

### 5.2 Supersessions applied

- AN 10 supersedes 07 for SEC-01, CNT-01, CNT-02 (now Low/P3, optional), PRD-01 (now a development gap), ARC-01 (candidate, not approved), DOM-02 (both modes), DAT-02 (verified, P1), UX-04 (ribbon, P1), UX-14 (deferred), DOC-01, OPS-01 (split into preview and production).
- AN 14 supersedes earlier analysis for DAT-02 (reproduced), FE-03/09/11 (verified) and adds UX-16, UX-17, UX-18, DAT-04.
- This roadmap supersedes AN 08 (R-items) and the TK DEVELOPMENT_ROADMAP (WI-items) as the plan. Both stay as references for IDs and detail.

### 5.3 Conflicting recommendations and resolutions

| #   | Conflict                                                                                                                                               | Resolution                                                                                                                                                                                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | **Deck-state location.** AN 08 R1.2 suggested building it in the app and upstreaming later. TK recommends the package (WI-12)                          | **Package** (MW-045). It is pure, generic and its invariants need library tests. Develop it against a real consumer through local linking (MW-029) and publish only once that consumer works                                       |
| C2  | **Default shuffle semantics.** DEC-06 recommended mode A as _the_ behaviour. Your revised D-06 says the engine supports both and each workflow chooses | **D-06 governs.** The package ships both `shuffleRemaining` (mode 2) and `reshuffleAll` (mode 1) with no default. The app chooses per workflow                                                                                     |
| C3  | **Invalid-count behaviour.** AN:DOM-01 said throw. DEC-02 offered throw in 0.4.0 or clamp in 0.3.1                                                     | **Split by severity** (MD-01): invalid values (negative, fractional, non-finite) throw from 0.3.1 as a defect fix. Over-length counts keep clamping in 0.3.x (documented) and throw from 0.4.0                                     |
| C4  | **Version pinning.** AN 15 §5 rule 2: exact pins. DEC-09: caret plus lockfile                                                                          | **Caret plus lockfile plus contract test** (MD-10). On 0.x, `^0.3.0` already accepts only 0.3.x patches, and the lockfile pins the resolved version. Not needed for the first batches                                              |
| C5  | **Release tooling.** TK recommends Changesets. AN 15 said "Changesets or tags"                                                                         | **Manual changelog and tags plus a scripted artefact check first** (MD-09). It needs no new dependency for two low-frequency packages. Revisit Changesets if releases become frequent                                              |
| C6  | **Public production gate.** AN 15 §5 gated production on D-02                                                                                          | Licensing is **deferred** (your scope). No local, test or preview work depends on it. Public production stays a separate, explicitly authorised step (MW-074). This roadmap does not decide what that approval must consider       |
| C7  | **Content corrections dependency.** AN 10 made CNT-04/05 depend on D-02                                                                                | **Dependency removed.** The three confirmed data errors are integrity corrections (MW-027), not licensing remediation                                                                                                              |
| C8  | **TK quick win: add LICENSE files** (WI-01)                                                                                                            | **Deferred** (your scope excludes licence files)                                                                                                                                                                                   |
| C9  | **TK-005 priority.** TK rated it P1                                                                                                                    | **P2.** It is a confirmed defect, but no known consumer is affected (the app imports ESM). It still ships in the first patch because it is XS                                                                                      |
| C10 | **UX-04 priority.** 07 rated it P2, 10 raised it to P1                                                                                                 | Split: **confirm-to-consume** (MW-008) is a P1 reliability fix. **Ribbon visuals** (MW-060) are P2, sequenced after the persistence foundation                                                                                     |
| C11 | **Documentation.** AN:DOC-02 proposed CLAUDE.md, ARCHITECTURE.md and DECISIONS.md                                                                      | This roadmap is the decision log and plan. Only a short `CLAUDE.md` per repository remains (optional, MW-010). No ARCHITECTURE or DECISIONS file                                                                                   |
| C12 | **Dataset size figures.** AN 14: about 152 KB gzip. TK: about 160 KB gzip                                                                              | Different measurement points. MW-050 establishes one baseline from `next build` before any optimisation (OI-03)                                                                                                                    |
| C13 | **Phase order.** AN 08, AN 15 §6 and D-03 differ                                                                                                       | This roadmap follows your Phase 0–7 framework. D-03's product order is kept for Phases 3, 5, 6 and 7. Release readiness (Phase 4) is orthogonal to D-03 and comes before multi-card features                                       |
| C14 | **Python validator (REQ-48).** AN treats it as moved to tarot-kit. TK recommends consolidating into Vitest                                             | REQ-48 is met by Vitest after MW-028 (optional, P3)                                                                                                                                                                                |
| C15 | **When to build deck state.** TK: with the first spread. Your framework: Phase 2                                                                       | Define the contract in Phase 2 (this document, §7.3). Implement it in Phase 2–3 with the **ribbon Daily Draw as its first consumer** (remaining counts, both shuffles), which reduces the risk of designing ahead of a real screen |

---

## 6. Consolidated work register

### 6.1 Classification key

- **Class:** Confirmed defect · Security risk · Data integrity · Technical debt · Existing requirement · Planned feature (unimplemented) · Optional enhancement · Deferred.
- **Action:** FIX · ADOPT · INTEGRATE · REPLACE · ENHANCE · EXTEND · CONSOLIDATE · RETAIN · DEFER.
- **Priority:** P0 critical · P1 core reliability · P2 important · P3 optional or future.
- **Approval status:** _Ready_ (ready for approval) · _Blocked: dependency_ · _Blocked: technical decision_ · _Blocked: product decision_ · _Deferred_ · _Rejected_ · _N/A_. No item is approved.
- **Implementation status:** all items are **Not started** on 2026-12-28.
- **Release:** _None_ (repository or app only) · _Patch_ · _Minor_ (breaking in 0.x where noted) · _Publication_ (needs your approval).

### 6.2 Register summary

| MW     | Title                                                | Sources                                                       | Class                | Action      | Owner            | Pri                        | Deps                                  | Effort | Release                      | Approval                                   |
| ------ | ---------------------------------------------------- | ------------------------------------------------------------- | -------------------- | ----------- | ---------------- | -------------------------- | ------------------------------------- | ------ | ---------------------------- | ------------------------------------------ |
| MW-001 | Next.js security upgrade                             | AN:SEC-01, AN:ARC-05, R0.1                                    | Security risk        | FIX         | arcana-nyx       | P0                         | —                                     | S      | None                         | **Ready**                                  |
| MW-002 | Automated dependency updates and audit job           | AN:OPS-02                                                     | Technical debt       | ENHANCE     | arcana-nyx       | P2                         | MW-001                                | XS     | None                         | Ready                                      |
| MW-003 | Card dialog accessibility                            | AN:UX-01, UX-16, UX-17, UX-11, UX-06, REQ-19                  | Confirmed defect     | FIX         | arcana-nyx       | P1                         | —                                     | S      | None                         | Ready                                      |
| MW-004 | Contrast, toggle semantics, labels                   | AN:UX-02, UX-03, UX-07, UX-15                                 | Confirmed defect     | FIX         | arcana-nyx       | P1                         | —                                     | XS–S   | None                         | Ready                                      |
| MW-005 | Versioned, ID-only daily persistence                 | AN:DAT-01, TK-102, REQ-35, REQ-36, WI-09, R1.1, D-04          | Data integrity       | FIX         | arcana-nyx       | P1                         | MD-08                                 | S      | None                         | Blocked: technical decision (MD-08)        |
| MW-006 | Multi-tab and midnight reliability                   | AN:DAT-02, REQ-12, D-10                                       | Confirmed defect     | FIX         | arcana-nyx       | P1                         | MW-005                                | S      | None                         | Blocked: dependency                        |
| MW-007 | Day-boundary and timezone policy                     | AN:DAT-04, D-10a                                              | Existing requirement | ENHANCE     | arcana-nyx       | P2                         | MW-005, MD-05                         | XS     | None                         | Blocked: product decision (MD-05)          |
| MW-008 | Select, then confirm to consume                      | D-10, AN:UX-04 (part), REQ-12, REQ-21 (part)                  | Confirmed defect     | FIX         | arcana-nyx       | P1                         | MW-005, MW-006                        | S      | None                         | Blocked: dependency                        |
| MW-009 | Consumer contract test                               | AN:TST-02, TK-101, WI-11                                      | Technical debt       | INTEGRATE   | arcana-nyx       | P2                         | —                                     | XS     | None                         | Ready                                      |
| MW-010 | Archive stale plans; minimal repo instructions       | AN:DOC-01, AN:DOC-02 (reduced), R0.3                          | Technical debt       | CONSOLIDATE | arcana-nyx       | P2                         | Roadmap approval                      | XS     | None                         | Ready                                      |
| MW-011 | Manifest and toolchain hygiene                       | AN:ARC-03, AN:OPS-03, AN:DOC-03, R2.3                         | Technical debt       | CONSOLIDATE | arcana-nyx       | P2                         | —                                     | XS     | None                         | Ready                                      |
| MW-020 | Draw-count input contract                            | AN:DOM-01, TK-001, TK-007 (part), DEC-02                      | Confirmed defect     | FIX         | tarot-kit        | P1                         | MD-01                                 | XS     | Patch, then minor            | Blocked: technical decision (MD-01)        |
| MW-021 | Own-property image lookup and images tests           | TK-006, TK-018 (part)                                         | Confirmed defect     | FIX         | tarot-kit-images | P1                         | —                                     | XS     | Patch                        | Ready                                      |
| MW-022 | Export conditions                                    | TK-005                                                        | Confirmed defect     | FIX         | both packages    | P2                         | MD-02                                 | XS     | Patch                        | Blocked: technical decision (MD-02)        |
| MW-023 | Package regression and API-surface tests             | TK-018                                                        | Technical debt       | ENHANCE     | both packages    | P2                         | MW-020, MW-021, MW-022                | S      | None                         | Blocked: dependency                        |
| MW-024 | Pack-install-import artefact check                   | TK-018, TK-005 (detection), WI-04                             | Technical debt       | ENHANCE     | tarot-kit (repo) | P1                         | MW-022                                | S      | None                         | Blocked: dependency                        |
| MW-025 | Release workflow: changelog, tags, checks            | AN:PKG-01, TK-016, REQ-44, WI-13, DEC-08                      | Technical debt       | ENHANCE     | tarot-kit (repo) | P1                         | MD-09                                 | S      | None                         | Blocked: technical decision (MD-09)        |
| MW-026 | Package documentation corrections                    | TK-015, TK-019 (docs), WI-03                                  | Technical debt       | FIX         | both packages    | P2                         | —                                     | XS     | Patch (README)               | Ready                                      |
| MW-027 | Targeted card data corrections                       | AN:CNT-04, AN:CNT-05 (confirmed instance), AN:CNT-06          | Data integrity       | FIX         | tarot-kit        | P2                         | MD-11 (replacement text)              | S      | Patch                        | Blocked: product decision (MD-11)          |
| MW-028 | Consolidate data validation into Vitest              | TK-017, TK-008 (Python part), WI-05, DEC-05, REQ-48, REQ-49   | Technical debt       | CONSOLIDATE | tarot-kit (repo) | P3                         | DEC-05                                | S      | None                         | Blocked: technical decision (DEC-05)       |
| MW-029 | Local co-development workflow and link guard         | AN:PKG-02, WI-15, D-01                                        | Technical debt       | ENHANCE     | both repos       | P2                         | OI-02, OI-07                          | XS–S   | None                         | Ready                                      |
| MW-030 | Domain constants and type guards                     | TK-009, WI-06                                                 | Technical debt       | EXTEND      | tarot-kit        | P2                         | —                                     | S      | Minor (0.4.0)                | Ready                                      |
| MW-031 | `getPhrases` helper                                  | TK-011 (helper), TK-104, DEC-07                               | Technical debt       | EXTEND      | tarot-kit        | P2                         | DEC-07                                | XS     | Minor (0.4.0)                | Blocked: technical decision (DEC-07)       |
| MW-032 | Immutable canonical data                             | AN:DOM-03, TK-002, WI-07, DEC-03                              | Confirmed defect     | FIX         | both packages    | P2                         | MD-03                                 | S      | Minor (0.4.0 / images 0.3.0) | Blocked: technical decision (MD-03)        |
| MW-033 | API consistency clean-up                             | TK-007, TK-008, TK-010 (optional), TK-019, DEC-04             | Technical debt       | CONSOLIDATE | tarot-kit        | P3                         | MW-020, DEC-04                        | S      | Minor (0.4.0)                | Blocked: technical decision (DEC-04)       |
| MW-034 | Configurable reversals and injectable randomness     | AN:DOM-04, TK-004, WI-08, D-07                                | Existing requirement | EXTEND      | tarot-kit        | P2                         | MD-07                                 | S      | Minor (0.4.0)                | Blocked: technical decision (MD-07)        |
| MW-040 | App duplication clean-up (current versions)          | TK-105, TK-106, TK-107, TK-109, AN:ARC-04, WI-10 (part 1)     | Technical debt       | CONSOLIDATE | arcana-nyx       | P3                         | —                                     | S      | None                         | Ready                                      |
| MW-041 | Adopt 0.4.0 constants, guards and phrases            | TK-103, TK-104, WI-10 (part 2)                                | Technical debt       | REPLACE     | arcana-nyx       | P3                         | 0.4.0 published                       | S      | Adopt 0.4.0                  | Blocked: dependency                        |
| MW-042 | Reversal preference in the app                       | REQ-42, AN:DOM-04, FE-38, R5.4, D-07                          | Existing requirement | ENHANCE     | arcana-nyx       | P2                         | MW-034 released, MW-005               | S      | Adopt 0.4.0                  | Blocked: dependency                        |
| MW-045 | Deck-state module                                    | AN:DOM-02, TK-003, TK-110, D-06, WI-12, R1.2, REQ-32          | Planned feature      | EXTEND      | tarot-kit        | P2 (P1 when spreads start) | MW-020, MW-032, MW-034, MW-029, MD-04 | M      | Minor (0.5.0)                | Blocked: technical decision (MD-04)        |
| MW-050 | Remove dataset from Home; server-render static lists | AN:ARC-01 (d), TK-105 (Home), R2.1                            | Technical debt       | ENHANCE     | arcana-nyx       | P2                         | —                                     | S–M    | None                         | Ready                                      |
| MW-051 | Package modular exports                              | D-11, AN:ARC-01 (a–c), TK-013                                 | Optional enhancement | DEFER       | tarot-kit        | P3                         | MW-050 measurement                    | —      | —                            | Deferred (MD-06)                           |
| MW-052 | Image formats and size                               | AN:PKG-03, TK-014, D-08                                       | Optional enhancement | DEFER       | tarot-kit-images | P3                         | MW-073                                | —      | —                            | Deferred                                   |
| MW-060 | Ribbon spread Daily Draw                             | AN:UX-04, REQ-02, REQ-10, REQ-21, FE-16…19, D-05, D-05a, R3.2 | Existing requirement | ENHANCE     | arcana-nyx       | P2                         | MW-008, MD-12, (MW-045 for counts)    | L      | None (adopts 0.5.0 if used)  | Blocked: product decision (MD-12)          |
| MW-061 | Shell and responsive polish                          | AN:UX-09, UX-18, UX-12, UX-13, UX-10                          | Technical debt       | FIX         | arcana-nyx       | P2/P3                      | — (UX-13 needs MW-005)                | S–M    | None                         | Ready                                      |
| MW-062 | Card Library refinements                             | AN:UX-05, REQ-25, REQ-26, REQ-27                              | Existing requirement | ENHANCE     | arcana-nyx       | P3                         | MW-050                                | M      | None                         | Ready                                      |
| MW-063 | Theme tokens and shared section component            | AN:ARC-02, R2.2                                               | Technical debt       | CONSOLIDATE | arcana-nyx       | P3                         | —                                     | S      | None                         | Ready                                      |
| MW-064 | App test harness: component, E2E, axe                | AN:TST-01, AN:TST-03, R1.3                                    | Technical debt       | ENHANCE     | arcana-nyx       | P1                         | MD-13 (new dev deps)                  | M      | None                         | Blocked: technical decision (MD-13)        |
| MW-070 | Security headers and CSP                             | AN:SEC-02                                                     | Security risk        | FIX         | arcana-nyx       | P1 (before public)         | MW-001                                | S      | None                         | Blocked: dependency                        |
| MW-071 | Metadata, favicon, manifest, robots, sitemap         | AN:UX-08                                                      | Existing requirement | ENHANCE     | arcana-nyx       | P2                         | —                                     | S      | None                         | Ready                                      |
| MW-072 | Error boundaries and error reporting                 | AN:OPS-04                                                     | Technical debt       | ENHANCE     | arcana-nyx       | P2                         | (reporting: MW-073)                   | S      | None                         | Ready (boundaries)                         |
| MW-073 | Vercel preview deployment                            | AN:OPS-01 (preview), REQ-45, D-08                             | Planned feature      | ENHANCE     | arcana-nyx       | P2                         | MW-001                                | S      | Deployment                   | Blocked: separate deployment approval      |
| MW-074 | Public production release and rollback               | AN:OPS-01 (production), REQ-45, REQ-47                        | Planned feature      | ENHANCE     | arcana-nyx       | P2                         | Phase 4 exit criteria                 | S      | Deployment                   | Blocked: separate deployment approval      |
| MW-075 | Privacy note and delete-my-data                      | AN:SEC-03, AN:DAT-03                                          | Existing requirement | ENHANCE     | arcana-nyx       | P2                         | MW-005                                | S      | None                         | Ready                                      |
| MW-076 | Real-device, WebKit and screen-reader validation     | AN 14 §6, AN 05                                               | Technical debt       | ENHANCE     | arcana-nyx       | P1 (before public)         | MW-003, MW-060                        | S      | None                         | Blocked: dependency                        |
| MW-080 | Multi-card spread readings                           | AN:PRD-01, REQ-30, REQ-32, REQ-33, FE-31…33, R5.1             | Planned feature      | EXTEND      | arcana-nyx       | P2                         | MW-045, MW-082 schema                 | L      | Adopts 0.5.0                 | Blocked: product decision (later)          |
| MW-081 | Spread template definitions                          | REQ-31                                                        | Planned feature      | EXTEND      | arcana-nyx       | P2                         | MW-080                                | S      | None                         | Blocked: product decision (later)          |
| MW-082 | Unified reading records and history                  | REQ-34, REQ-36, AN:DAT-03, AN:UX-13                           | Planned feature      | EXTEND      | arcana-nyx       | P2                         | MW-005                                | M      | None                         | Blocked: product decision (later)          |
| MW-083 | Journalling                                          | REQ-37, FE-34                                                 | Planned feature      | EXTEND      | arcana-nyx       | P2                         | MW-082                                | M      | None                         | Blocked: product decision (later)          |
| MW-084 | Data export and recovery                             | D-04, AN:DAT-03, FE-39                                        | Planned feature      | EXTEND      | arcana-nyx       | P2                         | MW-082                                | S      | None                         | Blocked: product decision (later)          |
| MW-085 | Nyx identity brief and copy                          | D-09, AN:UX-14, AN:PRD-02, REQ-50…55                          | Deferred             | DEFER       | arcana-nyx       | P3                         | D-09 brief                            | —      | —                            | Deferred                                   |
| MW-086 | Learning quiz                                        | REQ-38…41, FE-35, TK-020, R5.3                                | Planned feature      | DEFER       | arcana-nyx       | P3                         | MW-082                                | L      | —                            | Deferred                                   |
| MW-087 | Accounts and sync                                    | AN:PRD-03, REQ-46, R5.5                                       | Optional enhancement | DEFER       | arcana-nyx       | P3                         | D-04 revisit                          | XL     | —                            | Deferred                                   |
| MW-088 | PWA, offline, sharing, additional decks              | FE-40…44, R5.6                                                | Optional enhancement | DEFER       | both             | P3                         | —                                     | M each | —                            | Deferred                                   |
| MW-089 | EN/ZH phrase parity and keyword collisions           | AN:CNT-02, TK-011 (data), TK-020, WI-14                       | Optional enhancement | DEFER       | tarot-kit        | P3                         | —                                     | M      | —                            | Deferred (you are satisfied with the text) |
| MW-090 | tarot-kit 1.0.0                                      | DEC-10                                                        | Optional enhancement | DEFER       | tarot-kit        | P3                         | MW-045 in a shipped feature           | —      | Major                        | Deferred                                   |

Items marked **Ready** have no unresolved dependency or decision, but none is approved.

### 6.3 Work item detail

Fields not repeated from §6.2: objective, proposed action, benefit, risks, compatibility, release implications and acceptance criteria.

#### Arcana Nyx: security, accessibility, hygiene

**MW-001 Next.js security upgrade** (P0, S)

- **Action:** upgrade `next` and `eslint-config-next` to the latest 16.5.x patch available at implementation time (16.5.3 on 2026-12-28; minimum 16.4.5). Re-check the GitHub Advisory Database for any advisory listing that version. Then `pnpm why` / `pnpm audit --prod` for the build-time chain (`@babel/core`, `browserslist`, `semver`, `source-map-js`, `nanoid`). Update parent tools or add **scoped** `pnpm.overrides` only for advisories that remain. Re-verify `experimental.globalNotFound` (AN:ARC-05).
- **Benefit:** clears all 38 Next.js advisories, including the image-optimiser RCE family. **Risks:** behaviour changes across four minor versions (Turbopack, proxy, App Router). **Compatibility:** no app code change expected. **Release:** none.
- **Acceptance:** `pnpm audit --prod` shows no `next`, `sharp` or `postcss` advisory. Any remaining advisory is listed with its reason (build-time only, no fix). `pnpm check` and `next build` pass. Manual smoke of `/en`, `/zh`, `/en/daily`, `/en/cards`, the language redirect from `/`, the global 404 and image loading in both languages. Bundle sizes are recorded before and after.
- **Result (2026-12-28/29):** implemented in PR #2 (`a6b700c`, branch `chore/next-16.5.3-security`). `next` and `eslint-config-next` 16.5.3 (no advisory lists 16.5.3). `pnpm audit --prod`: 54 (5 critical) → 0. `pnpm install --frozen-lockfile` and `pnpm check` pass locally and in CI (Node 22). No source changes. Smoke test passed (all routes, redirect, global 404, optimiser serves local and rejects remote images, Daily Draw draw/restore and Library dialog in both languages, no console errors). Client JS per page −10 KB gzip (`/en` 392.3 → 382.4, `/en/daily` 415.1 → 405.0, `/en/cards` 414.9 → 404.9 KB). Lockfile changes are confined to the `next`, `sharp`, Babel and browserslist trees. **Merge on hold:** merging to `main` triggers an automatic Vercel production deployment (see §2.1 and MD-14).
- **Merged and deployed (2026-12-29):** PR #2 merged as `f2bf82b` (head `a6b700c` unchanged, current with `main`, CI green). Vercel production deployment `8924566682` for `f2bf82b`: success, the latest Production deployment. The public alias serves this build: per-route JS is 383/406/405 KB gzip for `/en`, `/en/daily`, `/en/cards`, matching the 16.5.3 build (382/405/405) rather than 16.2.4 (392/415/415). Every route returns 200, `/` redirects to `/en`, and the unknown route returns 404. Production smoke suite (`e2e/smoke.spec.ts` with `E2E_BASE_URL`, EN and ZH, desktop and mobile; navigation, Daily Draw draw/restore, Library, image loading, console errors): **16/16 passed**, no console or page errors. **Done.**

**Temporary dependency overrides (MW-001).** In `pnpm-workspace.yaml`. Each is limited to the vulnerable range and stays within the current major version.

| Override                                               | Advisory                                        | Pulled in by                                                         | Remove when                                                    |
| ------------------------------------------------------ | ----------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------- |
| `@babel/core@<7.29.6` → `^7.29.6`                      | GHSA-4x5r-pxfx-6jf8 (low)                       | `next` → `styled-jsx` → `@babel/core`                                | `styled-jsx` (via `next`) depends on `@babel/core` ≥ 7.29.6    |
| `browserslist@<4.28.7` → `^4.28.7`                     | GHSA-c83g-rgw3-j3cx, GHSA-73wf-gq98-2v4g (high) | `@babel/core` → `@babel/helper-compilation-targets` → `browserslist` | The resolved `browserslist` is ≥ 4.28.7 without the override   |
| `baseline-browser-mapping@>=2.0.0 <2.11.0` → `^2.11.0` | GHSA-w5vr-8v7q-w6rv (moderate)                  | `next` → `baseline-browser-mapping`                                  | `next` depends on `baseline-browser-mapping` ≥ 2.11.0          |
| `semver@>=6.0.0 <6.3.2` → `^6.3.2`                     | GHSA-rfgr-cjwv-66j6 (moderate)                  | `@babel/core` → `semver` 6.x                                         | The Babel chain resolves `semver` ≥ 6.3.2 without the override |

**Removal check** (at every `next` upgrade, or monthly via MW-002): remove one override, run `pnpm install` and `pnpm audit --prod`. If no advisory returns and `pnpm check` passes, keep it removed. Remove the whole `overrides` block once all four pass. Never widen an override to a new major version.

**MW-002 Automated dependency updates** (P2, XS)

- **Action:** Dependabot (no install needed) or Renovate, grouped weekly. Add a non-blocking `pnpm audit` CI job. **Benefit:** stays current after MW-001. **Risks:** PR noise; grouping limits it. **Acceptance:** a config file exists, and the audit job runs and reports without failing CI.
- **Recorded for assessment (from MW-001, 2026-12-28):** after the upgrade, `pnpm audit` (all dependencies) reports **22** advisories (1 critical, 16 high, 5 moderate), all in **dev-only lint tooling**, none in the production tree. Before the upgrade the full tree had 76.

  | Package           | Severity (count)        | Path                                                                                |
  | ----------------- | ----------------------- | ----------------------------------------------------------------------------------- |
  | `cross-spawn`     | critical (1), high (2)  | `eslint` → `cross-spawn`                                                            |
  | `brace-expansion` | high (10), moderate (2) | `eslint` → `minimatch`; `eslint-config-next` → `@typescript-eslint/*` → `minimatch` |
  | `js-yaml`         | high (3), moderate (1)  | `eslint` → `@eslint/eslintrc`                                                       |
  | `minimatch`       | moderate (2)            | `eslint-config-next` → `@typescript-eslint/*`                                       |
  | `zod`             | high (1)                | `eslint-config-next` → `eslint-plugin-react-hooks`                                  |

  Assess in MW-002: whether an `eslint` 9.x update or `@typescript-eslint` update clears them, or whether scoped overrides are needed. These run only on developer machines and CI against repository code.

**MW-003 Card dialog accessibility** (P1, S)

- **Action:** `DialogTitle` with the card name (UX-01). Tab/tabpanel ids and `aria-controls`, and semantic heading levels (UX-01). Return focus to a stable element after close (UX-16). Make the scroll region focusable and labelled (UX-17). Mark the drawn orientation (UX-11). Keep the section tab when switching orientation (UX-06).
- **Benefit:** fixes three serious axe violations and the lost focus. **Risks:** low. **Acceptance:** axe shows no serious violations for the dialog-open state. The dialog announces the card name. After Escape, focus is on the result heading or the "View details" control. Keyboard-only Tab reaches and scrolls the content.
- **Result (2026-12-29):** B-AN-02, PR #3 (`b653582`, `e3c0597`), **merged as `992e0a1` and deployed** (production deployment `8925077350`). The production run of the accessibility suite passed. Details in §14.2.

**MW-004 Contrast, toggle semantics, labels** (P1, XS–S)

- **Action:** raise `text.disabled` uses on meaningful text to ≥ 4.5:1 (UX-02). `aria-pressed` or a shared `ToggleButtonGroup` for scope buttons (UX-03). Decorative emoji in tab labels hidden from AT (UX-07); the copy itself waits for D-09. Language control as a two-option toggle with `lang` attributes (UX-15).
- **Acceptance:** axe shows no colour-contrast violations on the three pages. Scope state is announced. Screen-reader labels contain no emoji names.
- **Result (2026-12-29):** B-AN-02, PR #3 (`b653582`, `e3c0597`), **merged as `992e0a1` and deployed** (production deployment `8925077350`). The production run of the accessibility suite passed. UX-15 was done by hiding the visible EN/中文 labels from assistive technology, setting `lang` on them, and giving the control `role="switch"` with its existing accessible name (not a two-option toggle).

**MW-009 Consumer contract test** (P2, XS)

- **Action:** one Vitest file asserting 78 cards, the 22/56 split, the exports the app uses, and that every `getCardImageUrl(id)` exists in `public/images/rider-waite`. **Benefit:** catches a bad package release at install. **Acceptance:** it fails when run against a fixture missing one card or one image.
- **Result (2026-12-29):** B-AN-03, arcana-nyx PR #5 (`cf8fd7a`); **merged as `5e575cd` and deployed** (production deployment `8925554470`, production suite 48/48). `test/package-contract.test.ts` plus pure checks in `test/contract/checks.ts`. It covers installed versions against the app's ranges, runtime exports, type contracts, the dataset, EN/ZH text, lookups, scopes, shuffle, orientations, and images in the package and in `public/`. Fixture tests confirm the checks fail on a missing card, translation or image. Against the packed 0.3.1/0.2.2 tarballs, all contract checks pass.

**MW-010 Archive stale plans, minimal repo instructions** (P2, XS)

- **Action:** move `IMPLEMENTATION_PLAN.md` and `.github/prompts/plan-dailyDrawEnhancements.prompt.md` to `docs/archive/` with a one-line pointer to REQ-01…55 and this roadmap. Keep `NYX_CHARACTER_GUIDE.md` in place (it is input for D-09). Optional: a short `CLAUDE.md` per repository (commands, constraints, pointer to this roadmap). No ARCHITECTURE or DECISIONS files (C11).
- **Acceptance:** no live document references `packages/` or `validate_cards.py` as current. REQ IDs resolve.
- **Result (2026-12-29):** B-AN-03, PR #5 (`1205c79`); **merged as `5e575cd` and deployed** (production deployment `8925554470`, production suite 48/48). Both plans are in `docs/archive/`, unchanged apart from a pointer note. `CLAUDE.md` arrived with PR #4.

**MW-011 Manifest and toolchain hygiene** (P2, XS)

- **Action:** remove duplicated MUI/Emotion from the root manifest, `@types/node` matching the Node version, `engines` and `.nvmrc` for Node 22 (matching CI), remove the `.vscode` npm leftover, add `.pnpm-store` to `.gitignore` (ARC-03, OPS-03, DOC-03). **Risks:** lockfile churn. **Acceptance:** `pnpm install --frozen-lockfile` and `pnpm check` pass on Node 22 locally and in CI.
- **Result (2026-12-29):** B-AN-03, PR #5 (`54af4ba`); **merged as `5e575cd` and deployed** (production deployment `8925554470`, production suite 48/48). Root MUI/Emotion removed, `@types/node` `^22`, `.nvmrc` 22, `.vscode` leftover removed, `.pnpm-store` ignored. **`engines` not added:** Vercel reads `engines.node` to select the production Node version, so it is a deployment configuration change (MD-15).

#### Arcana Nyx: Daily Draw reliability

See §7.4 for the persistence contract and §7.5 for the day-boundary policy.

**MW-005 Versioned, ID-only daily persistence** (P1, S)

- **Action:** implement the v1 record (§7.4) for today's draw and history. Restore only through `getCardById`. Validate id, orientation, scope and date. Migrate the legacy `{date, card}` and history shapes once. Use app-local guards now; replace them with package guards in MW-041.
- **Benefit:** a malformed or stale stored card can never render. Smaller records. Ready for history. **Risks:** a migration bug loses today's draw; mitigate with fixture tests of the current format. **Compatibility:** one-way migration of local data. **Acceptance:** unit tests cover tampered id, bad orientation, unknown scope, malformed JSON, legacy shape, storage unavailable. Existing users see their current draw and history after the upgrade.

**MW-006 Multi-tab and midnight reliability** (P1, S)

- **Action:** make the commit itself safe against concurrent writes, not only the UI afterwards. Wrap read-check-write of the daily record in an exclusive Web Lock (`navigator.locks.request("arcana-nyx:daily-draw", { mode: "exclusive" }, …)`). Inside the lock, re-read and validate storage; if a valid record for today exists, do not write and show that record (first confirmed write wins). Where the Web Locks API is unavailable, fall back to the same re-read-before-write (a narrow race remains, documented). Then listen for the `storage` event to update other tabs, and re-evaluate the lock on `visibilitychange`, `focus` and a timer set to the next local midnight.
- **Acceptance:** reproductions from AN 14 §1 are reversed: tab B updates to show tab A's card without reload, and a draw in B after A is refused with A's result shown. With the clock moved past midnight, the deck becomes available after focus or the timer, with no reload. Covered by unit tests (fake timers, synthetic storage events). E2E coverage follows in MW-064.

**MW-007 Day-boundary and timezone policy** (P2, XS)

- **Action:** apply MD-05: store the IANA timezone with each record, and add a short UI note that the daily draw resets at local midnight on this device. **Acceptance:** a record made in one timezone is shown correctly after a timezone change, and existing records are never rewritten.

**MW-008 Select, then confirm to consume** (P1, S)

- **Action:** a tap or Enter selects a card (visible selected state, can be changed). An explicit Confirm action reveals the card and writes the record. On the current grid first; the ribbon (MW-060) reuses the same state machine. Selection is UI state only and is never persisted.
- **Benefit:** fixes the accidental-tap consumption (D-10). **Acceptance:** selecting and reselecting writes nothing to storage. Only Confirm writes. Reload after selection, before confirmation, shows the deck again. Keyboard and screen-reader users can select, change and confirm (radio-group semantics or equivalent, with the selection announced).

#### tarot-kit: stabilisation and release

**MW-020 Draw-count input contract** (P1, XS)

- **Action:** apply MD-01 (§11.2) to `drawCardsFrom` and `drawCards`. **Benefit:** computed counts in spreads can't silently return wrong results. **Risks:** a consumer relying on invalid input. None known (the app passes no counts). **Compatibility:** invalid-value errors are a defect fix (patch). The over-length change is breaking in 0.x (0.4.0). **Acceptance:** tests for −1, −2, 2.5, `NaN`, `Infinity`, `-Infinity`, 0, deck size, deck size + 1, empty input. README documents the contract.
- **Result part 1 (2026-12-29):** tarot-kit PR #1 (`2731e1d`, `c70629b`), **merged as `d9265e3`**; **not published** (ships in R1). Negative, fractional, `NaN`, infinite and non-number counts throw `RangeError`; `0` returns `[]`; over-length still clamps (documented as deprecated, throws from 0.4.0). Part 2 (over-length) stays in B-TK-04.

**MW-021 Own-property image lookup and images tests** (P1, XS)

- **Action:** `Object.hasOwn(imageMap, id)` in `hasImage` and `getImagePath`. Add the images package's first tests: every kit id maps to an existing file, no extra files, prototype keys are rejected, file dimensions are uniform. **Acceptance:** `hasImage("constructor") === false`, `getImagePath("__proto__") === undefined`. Removing one file fails a test.
- **Result (2026-12-29):** tarot-kit PR #1 (`2731e1d`, `c70629b`), **merged as `d9265e3`**; **not published** (ships in R1). Uses `Object.prototype.hasOwnProperty.call` rather than `Object.hasOwn`, because the images package compiles against lib ES2020; the behaviour is the same. First images tests: 78 ids map to 78 distinct files that exactly match `images/` (removing or adding a file fails), plus valid, unknown and inherited ids. Not done: the uniform-dimension check.

**MW-022 Export conditions** (P2, XS)

- **Action:** add `"default": "./dist/index.js"` to `exports["."]` in both packages and `"./package.json"` to tarot-kit (MD-02). **Compatibility:** additive. **Acceptance:** `require.resolve` succeeds, and `require()` succeeds on Node versions that support `require(esm)` (OI-04). ESM import is unchanged.
- **Result (2026-12-29):** tarot-kit PR #1 (`2731e1d`, `c70629b`), **merged as `d9265e3`**; **not published** (ships in R1). `default` condition in both packages; `./package.json` added to tarot-kit. OI-04 answered by a manual pack-and-install check: ESM import works on Node 20.11, 22.24 and 24.13; `require.resolve` works on all three; `require()` works on 22.24 and 24.13 (no warnings) and fails on 20.11 with `ERR_REQUIRE_ESM`. The published 0.3.0/0.2.1 fail `require` and `require.resolve` with `ERR_PACKAGE_PATH_NOT_EXPORTED`. TypeScript 6.0: types resolve under `bundler`, under `nodenext` (`.mts`, and `.cts` with `import x = require()`), and under `node16` for ES modules; `node16` `.cts` is refused with TS1471. Both READMEs have a "Module format" table limited to these results.

**MW-023 Package regression and API-surface tests** (P2, S)

- **Action:** tests for unknown scopes, duplicate input, inputs that must not be mutated, an export-surface snapshot for both packages, and type-level tests where types are part of the contract. **Acceptance:** reverting MW-020, MW-021 or MW-022 fails at least one test.
- **Progress (2026-12-29):** regression tests for MW-020, MW-021 and the image map are in B-TK-01 (reverting MW-020 fails 7 tests, reverting MW-021 fails 1). Still open: unknown scope, duplicate input, non-mutation, the export-surface snapshot and type-level tests.

**MW-024 Pack-install-import artefact check** (P1, S)

- **Action:** a script and CI job that runs `pnpm pack` on both packages, installs the tarballs into a temporary fixture, then runs an ESM import, a `require`, a strict type-check and the image-file check. No new dependency is required. `publint` and `@arethetypeswrong/cli` are optional (MD-09). **Acceptance:** with MW-022 reverted, the job fails. It runs on every PR and before every publication.
- **Result (2026-12-29):** B-TK-02, tarot-kit PR #3 (`31e77e6`); **merged as `3d60dd1`**. Two release-mode defects found while preparing R1 are fixed in the R1 PR (§14.7). `tools/release/check-packages.mjs` (`pnpm check:packages`; CI job on Node 22 and 24) checks: tarball contents and export targets; a clean install of both tarballs outside the repository; ESM imports and the export snapshot; `require.resolve` and documented `require()`; strict `tsc` (bundler, nodenext ESM and CJS); dataset and image-map integrity (PNG, uniform 300×527, which closes the MW-021 remainder); versions and changelogs. 66/66 on Node 22.24 and 24.13. With MW-022 reverted, 5 checks fail (acceptance met). `--release` adds clean tree, changelog entry, not-yet-published and no-tag checks for the package being published.

**MW-025 Release workflow** (P1, S)

- **Action:** per MD-09: `CHANGELOG.md` per package, `git tag <package>@<version>`, `prepublishOnly` runs build, typecheck, tests and MW-024, and a short release checklist in the tarot-kit README (§9.3). Backfill tags for 0.3.0 and 0.2.1 at `ed54fcc`. **Approval:** creating and pushing tags writes to the remote and needs your go-ahead at the time. **Acceptance:** every published version has a tag and a changelog entry. The checklist is followed for the next release.
- **Result (2026-12-29):** B-TK-02, PR #3 (`fb51621`); **merged as `3d60dd1`**. Manual `CHANGELOG.md` per package, with R1 changes under Unreleased. Tags `tarot-kit@<v>` / `tarot-kit-images@<v>`. `prepublishOnly` runs build, typecheck, tests and `release:check`. The README "Releasing" section has the checklist and failure handling (MD-09 (a), as you directed; no Changesets). Historical tags: see §14.7. R1 dry run (local, discarded): `release:check` passes for 0.3.1 and 0.2.2.

**MW-026 Package documentation corrections** (P2, XS)

- **Action:** fix the images README (aspect names, sizes, strict-safe examples). In the kit README, document data order, id stability ("ids are stable; renames are breaking"), `zh` = Traditional Chinese (`zh-Hant`), the input contract (MW-020) and the module contract (MD-02). **Acceptance:** each README example type-checks under `strict`.
- **Progress (2026-12-29):** B-TK-01 documented the input contract and the module contract (MD-02) in the READMEs. Still open: the images README corrections (aspect names, sizes, strict-safe examples), data order, id stability, and `zh` = Traditional Chinese.

**MW-027 Targeted card data corrections** (P2, S)

- **Scope:** only the three confirmed errors. (1) Death: replace the 8 `contextualMeanings` entries and `readingAspects.advice.reversed`, which duplicate Judgement's, in EN and ZH. (2) The Emperor `work.upright` ZH: correct the garbled character. (3) Queen of Wands `love.upright` EN: remove "pregnancy and childbirth". Keep the structure, style and bilingual approach. No other text changes.
- **Also:** add a cross-card duplicate check to the dataset tests (identical ZH context lists on two different cards fail).
- **Dependency:** MD-11. The Death text has to be written; you write or approve the replacement before it is merged. **Release:** patch (data only), flagged in the changelog. **Acceptance:** the duplicate check passes, and the three diffs touch only the named fields.

**MW-028 Consolidate data validation** (P3, S)

- **Action:** if DEC-05 = consolidate: port every Python rule to a Vitest schema test over the source data, add the missing rules ((suit, number) uniqueness, 22/56 split, integers that are not booleans, trimmed non-empty strings), then remove the Python validator, `cards.generated.json`, its export script and CI steps. **Risks:** an unknown consumer of the JSON (none found). **Acceptance:** each removed rule has a Vitest equivalent that fails on a crafted bad card.

**MW-029 Local co-development workflow and link guard** (P2, XS–S)

- **Action:** document §9.2 in both READMEs. Add an arcana-nyx CI step that fails on any committed `link:`, `file:` or `workspace:` specifier or override for `@cometpisces/*`. Resolve OI-02 (Turbopack resolution outside the project root) and OI-07 (current `pnpm link` behaviour) while writing it. **Acceptance:** a test branch with a committed link fails CI. The documented steps work once end to end against a local tarot-kit change.

#### tarot-kit: API hardening (0.4.0)

**MW-030 Domain constants and type guards** (P2, S)

- **Action:** `SUITS` (canonical order), `ARCANA`, `DECK_SCOPES`, `ORIENTATIONS`, `SUPPORTED_LANGUAGES`, `READING_ASPECT_KEYS`, `CONTEXT_KEYS` as `readonly … as const`, with the existing types derived from them. Guards: `isCardOrientation`, `isDeckScope`, `isSupportedLanguage`, `isMinorArcanaSuit`, `isCardId` (own-property lookup). **Compatibility:** additive. **Acceptance:** type tests show each type equals `(typeof CONST)[number]`. Guards reject `"Upright"`, `null`, `""` and `"constructor"`.

**MW-031 `getPhrases` helper** (P2, XS)

- **Action:** `getPhrases(text: LocalizedText | string, lang?) → string[]`, split on `/`, trimmed, empty items removed. Keep the `/` string format (DEC-07). **Acceptance:** identical output to the app's current splitting for all 78 cards, except that empty segments are dropped.

**MW-032 Immutable canonical data** (P2, S)

- **Action:** apply MD-03: deep-freeze `cards` and `imageMap` at module load, type them and `getAllCards()` as readonly, accept readonly inputs everywhere, and always return new arrays from filters. **Risks:** consumers that mutate get a `TypeError` in strict mode, and code typed as mutable `TarotCard[]` gets type errors. The app is unaffected at runtime (it never mutates; verified by analysis) and needs a type check after the bump. **Release:** tarot-kit 0.4.0 and images 0.3.0. **Acceptance:** `Object.isFrozen(getAllCards()[0].meaning.upright)` is true. A type test shows `.push` on `getAllCards()` does not compile. The app type-checks unchanged against a linked build.

**MW-033 API consistency clean-up** (P3, S)

- **Action:** `getDeck({ cards?, scope?, shuffle?, random? })`, keeping `getDeckByScope` as deprecated. Unknown scope throws. Use `SupportedLanguage` and `ArcanaType` in signatures. Generic `shuffleCards<T>(items: readonly T[]): T[]`. Consistent empty-input behaviour between `drawCardsFrom` and `drawRandomCardFrom`. Remove `TarotCard.image?` (DEC-04). Make `validateUniqueCardIds` internal or list-based. Library tsconfig without Node types. Optional: a generated `CardId` union (TK-010). **Acceptance:** every changed signature has a test. The changelog lists each breaking change with a migration line.

**MW-034 Configurable reversals and injectable randomness** (P2, S)

- **Action:** per MD-07: optional `{ random?: () => number; reversedProbability?: number }` on `shuffleCards`, `getRandomOrientation` and the draw functions. Defaults unchanged (`Math.random`, 0.5). No seeded PRNG shipped. **Acceptance:** with a fixed `random`, output is deterministic. `reversedProbability: 0` never yields reversed and `1` always does. Values outside `[0, 1]` or non-finite throw `RangeError`.

#### Arcana Nyx: package utilisation

Per your instruction, interactive card selection is kept. The random-draw helpers are **not** adopted for Daily Draw.

| MW     | Existing package capability                        | Current app implementation                                                    | Proposed change                                                      | Benefit                                           | Package change      | Installed versions? | Acceptance                                                                     |
| ------ | -------------------------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------- | ------------------- | ------------------- | ------------------------------------------------------------------------------ |
| MW-005 | `getCardById`                                      | Restores the stored card object as a fallback (`storage.ts`)                  | Restore only through `getCardById`; ID-only records                  | No stale or tampered card can render              | None                | **Yes**             | MW-005 tests                                                                   |
| MW-009 | `getAllCards`, `getCardImageUrl` via images map    | No contract test                                                              | Contract test                                                        | Catches bad releases                              | None                | **Yes**             | Fails on a broken fixture                                                      |
| MW-040 | Package types `CardOrientation`, `MinorArcanaSuit` | Re-declared literal unions (`OrientationChip.tsx`, `glossary.ts`)             | Import package types                                                 | One source of truth for types                     | None                | **Yes**             | No hand-written orientation or suit unions remain                              |
| MW-040 | `getLocalizedText`                                 | Mixed with direct `[language]` indexing                                       | One convention                                                       | Consistency                                       | None                | **Yes**             | `grep` finds one access pattern                                                |
| MW-040 | (none needed)                                      | Image prefix in two files; copy script never prunes                           | One shared constant; prune stale files                               | No drift                                          | None                | **Yes**             | One definition; stale files removed on copy                                    |
| MW-040 | Data order                                         | Library "All" inherits undocumented package order                             | Sort by a canonical suit order (app constant now, `SUITS` later)     | Consistent order with the filter chips            | None (MW-030 later) | **Yes**             | Library order matches the chip order                                           |
| MW-050 | (none needed)                                      | Home imports the dataset to print 78/22/56                                    | Static counts or server-rendered counts                              | Removes about 150 KB gzip from Home               | None                | **Yes**             | Home bundle has no card data (measured)                                        |
| MW-041 | `DECK_SCOPES`, `SUPPORTED_LANGUAGES`, guards       | App lists and `isSupportedLanguage` in `glossary.ts`, `i18n.ts`, `storage.ts` | Re-export or import from the package                                 | Removes duplication; storage and URL validation   | MW-030 (0.4.0)      | No                  | `grep` finds no hand-written scope, language or orientation lists              |
| MW-041 | `getPhrases`                                       | `.split("/").map(trim)` in two components                                     | Use `getPhrases`                                                     | No empty chips; one format owner                  | MW-031 (0.4.0)      | No                  | Chip output unchanged in both languages                                        |
| MW-042 | `reversedProbability` option                       | Fixed 50/50 `getRandomOrientation()`                                          | Pass 0 or 0.5 from the user preference                               | "Upright only" mode (REQ-42)                      | MW-034 (0.4.0)      | No                  | With reversals off, no reversed card in 200 draws (deterministic RNG in tests) |
| MW-045 | `createDeck`, `drawAt`, `shuffleRemaining`, …      | `TarotCard[]` in React state; mode 1 only                                     | Ribbon Daily Draw holds a `DeckState` (optional), spreads require it | Remaining counts; duplicate-free multi-card draws | MW-045 (0.5.0)      | No                  | §7.3 acceptance                                                                |

**MW-040 App duplication clean-up** (P3, S): the rows above marked "Installed versions? Yes", excluding MW-005, MW-009 and MW-050. **Acceptance:** UI output unchanged in both languages (tests plus a manual check).

- **Result (2026-12-29):** B-AN-03, PR #5 (`bd46723`); **merged as `5e575cd` and deployed**; production checks the Library order in EN and ZH. Package types replace the hand-written unions. `getLocalizedText` is the one access pattern. One shared image-folder constant, and the copy script prunes stale images. The Library "All" view now follows the chip order (Major, Wands, Cups, Swords, Pentacles): the one visible change, tested in both languages.

**MW-041 Adopt 0.4.0** (P3, S): bump the range to `^0.4.0`, type-check, then replace the duplicates. **Acceptance:** as in the table. `pnpm check` passes. Manual check of Daily Draw and Library in both languages.

**MW-042 Reversal preference** (P2, S): a stored preference `reversals: boolean` (default on), a settings control, and passing `reversedProbability` per workflow (MD-07). The record stores the resulting orientation, as today. **Acceptance:** the preference persists, is validated on load, and defaults to on when absent or invalid.

#### Deck state

**MW-045 Deck-state module** (P2, M): contract, sequence and acceptance in §7.3.

#### Performance

**MW-050 Remove dataset from Home; server-render static lists** (P2, S–M)

- **Action:** first measure (OI-03): per-route first-load JS from `next build`, the gzip size of the data chunk, and Library LCP under the AN 14 throttling profile. Then remove the dataset import from Home and evaluate server-rendering the Library grid with only the fields it needs, loading interpretation text when the dialog opens. Re-measure.
- **Benefit:** fewer bytes on Home and possibly Library. **Risks:** client/server boundary changes in the Library (state, dialog). **Acceptance:** before/after table in the PR. Home ships no card text. No regression in CLS, the 180 ms tap-to-dialog time or tests. A Library change is kept only if it improves measured bytes or LCP.

#### Arcana Nyx: feature refinement and release readiness

**MW-060 Ribbon spread Daily Draw** (P2, L)

- **Action:** per MD-12 (§11.2): overlapping horizontal ribbon of face-down cards using the existing card back at its full ratio, stable shuffled order, horizontal scrolling where the viewport needs it, layered shadows, subtle lift on hover/focus/selection, explicit selection and Confirm (MW-008), shuffle and reveal animations using `transform`/`opacity` only, a reduced-motion fallback, and a remaining-card count where relevant. Touch: a scroll gesture never selects. Keyboard: arrow keys move through cards, Enter/Space selects.
- **Risks:** performance with 78 layered elements on low-end phones. Scroll-versus-tap discrimination on iOS. Discoverability of horizontal scroll. **Acceptance:** no scroll gesture selects a card (real-device check, MW-076). Smooth scrolling and reveal on a mid-range phone (measured). Reduced motion shows no animation. axe has no serious violations. Keyboard-only selection and confirmation work. Visual direction is approved by you on a preview or screenshots before merge.

**MW-061 Shell and responsive polish** (P2/P3, S–M): `env(safe-area-inset-bottom)` and `100dvh` (UX-09). Stacked dialog layout below about 480 px (UX-18). Auto-open the result only right after drawing (UX-12). Localised history dates and tap-to-open (UX-13, after MW-005). CJK font stacks and no uppercase on CJK captions (UX-10, P3). **Acceptance:** per finding; checked at 390 px and on a real iPhone (MW-076).

**MW-062 Card Library refinements** (P3, M): sticky filter and suit sections (UX-05), previous/next within the filtered list (REQ-25), keep dialog state across a language switch (REQ-26), `/cards/[id]` route (REQ-27). **Acceptance:** per REQ.

**MW-063 Theme tokens and shared section component** (P3, S): move hard-coded colours and gradients into the theme, and merge the near-duplicate section components (ARC-02). **Acceptance:** no visual change (screenshot comparison).

**MW-064 App test harness** (P1, M)

- **Action:** per MD-13: component tests (jsdom and Testing Library) for Daily Draw and the card dialog; 5–6 Playwright specs against `next start` (Daily Draw select/confirm/restore, multi-tab, midnight with the Playwright clock, Library filter and dialog, language switch, 390 px mobile profile); axe in E2E; report-only coverage (TST-03). Use WebKit in Playwright as a partial proxy for Safari.
- **Acceptance:** CI runs unit, component and E2E on every PR. axe reports zero serious violations on the three pages after MW-003/004.
- **Progress (2026-12-29, MD-13):** Playwright and axe infrastructure is in PR #3 (`b653582`). It adds the smoke and accessibility suites (Chromium; desktop and mobile viewports) and the CI job `E2E and accessibility`. Still open for MW-064: component tests (Testing Library, jsdom), the WebKit project, multi-tab and midnight specs, the Library filter and language-switch specs, and coverage.

**MW-070 Security headers and CSP** (P1 before public, S): `headers()` with CSP compatible with Emotion, `frame-ancestors`, `Referrer-Policy`, `nosniff`, `Permissions-Policy`, and `poweredByHeader: false`. After MW-001 (GHSA-ffhc-5mcf-pf4q affects nonce CSP before 16.2.5). **Acceptance:** headers present on the preview. No CSP violations in the console on any page.

**MW-071 Metadata and icons** (P2, S): `icon`, `apple-icon`, `manifest.ts`, `robots.ts`, `sitemap.ts`, static OG image. Avoid dynamic `next/og` unless needed (advisory class in AN 11). **Acceptance:** Lighthouse PWA/SEO basics pass for these items.

**MW-072 Error boundaries and reporting** (P2, S): `error.tsx` and `global-error.tsx` with bilingual copy. Error reporting is chosen with the preview deployment. **Acceptance:** a thrown render error shows the boundary in both languages.

**Existing deployment (found 2026-12-29).** The Vercel project is already linked: branch pushes build SSO-protected previews and pushes to `main` deploy public production at `arcana-nyx.vercel.app`. MW-073 and MW-074 therefore become "bring the existing deployment under the approval rules" rather than "set it up". The deployment policy is MD-14 (approved: option (a), 2026-12-29). **Post-merge verification** (used for B-AN-01): check the GitHub deployment for the merge commit (environment Production, state success, latest), check that the public alias serves the new build, and run `e2e/smoke.spec.ts` against production with `E2E_BASE_URL`. The Vercel CLI is not installed, and preview URLs require Vercel SSO.

**MW-073 Vercel preview deployment** (P2, S): link the project, deploy previews from branches, no public announcement. **Approval:** deployment needs your explicit go-ahead. **Acceptance:** E2E suite passes against the preview URL.

**MW-074 Public production release and rollback** (P2, S): production domain, a documented rollback (promote the previous deployment), monitoring. **Approval:** separate explicit approval. **Acceptance:** all Phase 4 exit criteria (§10.4) met. Rollback rehearsed once.

**MW-075 Privacy note and delete-my-data** (P2, S): state that readings stay on this device and browser, add a clear-data control, and note the Safari storage-eviction caveat (AN 14 §5). **Acceptance:** clear-data removes every app key and the UI reflects it immediately.

**MW-076 Real-device, WebKit and screen-reader validation** (P1 before public, S): iPhone Safari and one Android Chrome device. VoiceOver and TalkBack walkthrough of Daily Draw and Library. 200% zoom. Current axe version and Lighthouse. **Acceptance:** a checklist in the PR or this roadmap's progress log, with defects filed as MW items.

#### Phases 5–7 (planned, not detailed)

MW-080…MW-090 are listed in §6.2. They need product decisions when their phase starts (§11.4), and their acceptance criteria will be written then. The reading-record direction in §7.4 keeps MW-082 compatible with MW-005.

---

## 7. Dependency-aware development roadmap

### 7.1 Phases

| Phase | Goal                                     | App track (arcana-nyx)                                                                | Package track (tarot-kit)                                                                   | Exit criteria                                                                                                    |
| ----- | ---------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **0** | Immediate technical remediation          | MW-001, MW-003, MW-004, MW-009, MW-010                                                | MW-020 (invalid values), MW-021, MW-022, MW-023, MW-027                                     | SEC-01 closed. axe serious = 0 for dialog. Package defects fixed with tests on `main` (not yet published)        |
| **1** | Package stabilisation, release workflow  | MW-011, MW-029 (app side), MW-040                                                     | MW-024, MW-025, MW-026, MW-029 (pkg side), MW-028 (optional)                                | **Release R1** (0.3.1 / 0.2.2) published with tags, changelog and artefact check. App contract test passes on R1 |
| **2** | Shared domain and persistence foundation | MW-005, MW-006, MW-007, MW-008, MW-064, MW-050                                        | MW-030, MW-031, MW-032, MW-033, MW-034 → **R2** (0.4.0); MW-045 contract and implementation | Daily Draw reliable (D-10 met). E2E in CI. R2 published and adopted (MW-041)                                     |
| **3** | Existing feature refinement              | MW-060 (with MW-045 as first consumer → **R3** 0.5.0), MW-042, MW-061, MW-062, MW-063 | MW-045 release                                                                              | Ribbon approved and shipped. Reversal preference. Responsive and accessible on real devices                      |
| **4** | MVP release readiness                    | MW-070, MW-071, MW-072, MW-075, MW-076, MW-002, MW-073 → MW-074                       | —                                                                                           | §10.4 checklist. Preview approved and live. Production only with your separate approval                          |
| **5** | Multi-card readings and spreads          | MW-080, MW-081                                                                        | (spread position sets stay in the app)                                                      | Defined when the phase is approved                                                                               |
| **6** | Reading history and journalling          | MW-082, MW-083, MW-084                                                                | —                                                                                           | Defined when the phase is approved                                                                               |
| **7** | Nyx and expansion                        | MW-085, MW-086, MW-087, MW-088                                                        | MW-090                                                                                      | After the D-09 brief and product approval                                                                        |

Phase boundaries are not gates for the other track. Package Phase 1 does not wait for app Phase 0, and app Phase 2 persistence work does not wait for any package release.

### 7.2 Dependency graph

```mermaid
flowchart LR
  subgraph APP["arcana-nyx"]
    MW001[MW-001 Next.js upgrade] --> MW070[MW-070 headers/CSP]
    MW001 --> MW002[MW-002 dep updates]
    MW001 --> MW073[MW-073 preview]
    MW003[MW-003 dialog a11y]
    MW004[MW-004 contrast/toggles]
    MD08{{MD-08 schema}} --> MW005[MW-005 versioned storage]
    MW005 --> MW006[MW-006 multi-tab + midnight]
    MD05{{MD-05 timezone}} --> MW007[MW-007 tz policy]
    MW005 --> MW007
    MW006 --> MW008[MW-008 select→confirm]
    MD13{{MD-13 test deps}} --> MW064[MW-064 E2E + axe]
    MW008 --> MW060[MW-060 ribbon]
    MD12{{MD-12 ribbon}} --> MW060
    MW050[MW-050 bundle measure + Home]
    MW060 --> MW076[MW-076 real devices]
    MW076 --> MW074[MW-074 production]
    MW073 --> MW074
    MW005 --> MW082[MW-082 history]
  end
  subgraph PKG["tarot-kit"]
    MD01{{MD-01 counts}} --> MW020[MW-020 count contract]
    MW021[MW-021 hasOwn + image tests]
    MD02{{MD-02 module}} --> MW022[MW-022 exports]
    MW022 --> MW024[MW-024 pack check]
    MD09{{MD-09 release}} --> MW025[MW-025 release workflow]
    MW020 & MW021 & MW022 --> MW023[MW-023 tests]
    MD11{{MD-11 Death text}} --> MW027[MW-027 data fixes]
    MW024 & MW025 --> R1((R1 0.3.1/0.2.2))
    MW020 & MW021 & MW022 & MW026[MW-026 docs] --> R1
    MW030[MW-030 constants/guards] --> R2((R2 0.4.0))
    MW031[MW-031 getPhrases] --> R2
    MD03{{MD-03 immutability}} --> MW032[MW-032 freeze] --> R2
    MW033[MW-033 API clean-up] --> R2
    MD07{{MD-07 orientation}} --> MW034[MW-034 RNG/reversals] --> R2
    MD04{{MD-04 deck state}} --> MW045[MW-045 deck state]
    MW032 & MW034 --> MW045 --> R3((R3 0.5.0))
  end
  MW029[MW-029 link workflow] --> MW045
  R1 --> MW009[MW-009 contract test rerun]
  R2 --> MW041[MW-041 adopt 0.4.0]
  R2 --> MW042[MW-042 reversal pref]
  R3 --> MW060
  R3 --> MW080[MW-080 spreads]
```

`MW-060` can start before R3 on the current array state, and adopt `DeckState` when R3 is published. Only spreads (MW-080) strictly require R3.

### 7.3 Deck-state contract (MW-045)

**Scope.** Generic, framework-free and immutable primitives. Arcana Nyx decides when each operation is allowed in a user journey. No spread, position or reading concepts in the package.

**Minimal public API (proposal; final names in the PR):**

```ts
interface DrawnCard { readonly card: TarotCard; readonly orientation: CardOrientation }
interface DeckState {
  readonly remaining: readonly TarotCard[]; // order = current shuffled order
  readonly drawn: readonly DrawnCard[];     // order = draw order
}
interface RandomOptions { random?: () => number }                       // MW-034
interface DrawOptions extends RandomOptions { reversedProbability?: number } // MW-034

createDeck(opts?: { cards?: readonly TarotCard[]; scope?: DeckScope; shuffle?: boolean } & RandomOptions): DeckState;
drawAt(deck: DeckState, index: number, opts?: DrawOptions): { deck: DeckState; card: DrawnCard }; // the user's pick
drawTop(deck: DeckState, opts?: DrawOptions): { deck: DeckState; card: DrawnCard };              // automatic draw
shuffleRemaining(deck: DeckState, opts?: RandomOptions): DeckState; // mode 2: drawn stays aside, unchanged
reshuffleAll(deck: DeckState, opts?: RandomOptions): DeckState;     // mode 1: drawn returns, all shuffled
toDeckRecord(deck: DeckState): DeckRecordV1;
fromDeckRecord(record: unknown, opts?: { cards?: readonly TarotCard[] }): DeckState | undefined;

interface DeckRecordV1 {
  v: 1;
  remaining: string[];                                   // card ids in order
  drawn: { cardId: string; orientation: CardOrientation }[];
}
```

A "reset" is `createDeck` with the same options. It needs no separate function.

**Semantics and the clarifications you asked for:**

| Question                                                 | Package behaviour                                                                                                                                                                                                                                      | App responsibility (Arcana Nyx)                                                                                                                                                                    |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cards already assigned to reading positions, then mode 1 | `reshuffleAll` returns **all** drawn cards to the pool and empties `drawn`. The package has no positions                                                                                                                                               | Offer full recombination only when no confirmed card is in the current reading, or as an explicit "start over" that clears the reading after confirmation. Daily Draw: only before confirmation    |
| Does reshuffling change orientations?                    | Orientation is assigned **at draw time**, never stored on remaining cards. Mode 2 leaves drawn cards and their orientations unchanged. Mode 1 discards them                                                                                            | Confirmed orientations live in the reading record, not the deck                                                                                                                                    |
| Selected but unconfirmed cards                           | Not a package concept. `drawAt` is called **only on confirmation**                                                                                                                                                                                     | Selection is UI state (index or id). Any shuffle or scope change clears the selection                                                                                                              |
| Deck scope change during a reading                       | Scope is an input to `createDeck`. There is no in-place scope change                                                                                                                                                                                   | Allowed only while no card is confirmed. Otherwise it requires "start over"                                                                                                                        |
| Invalid, empty or exhausted operations                   | `drawAt` with an index that is not an integer in `[0, remaining.length)` throws `RangeError`. `drawTop` on an empty deck throws `RangeError`. Shuffling an empty `remaining` returns an equal state. `createDeck` with duplicate ids in `cards` throws | Disable draw controls when `remaining.length === 0`, and show the remaining count                                                                                                                  |
| Restoring state without corrupting a reading             | `fromDeckRecord` returns `undefined` unless every id is known, no id appears twice across `remaining` and `drawn`, and every orientation is valid                                                                                                      | The **reading record is the source of truth** for confirmed cards. If a deck record fails validation, rebuild the deck from the scope minus the reading's confirmed card ids, and keep the reading |
| Persistence of deck state                                | Serialisable, versioned record                                                                                                                                                                                                                         | Daily Draw does not persist deck state. Spreads persist it only if resuming an in-progress reading is approved (Phase 5)                                                                           |

**Invariants (property tests over random operation sequences):** `remaining ∪ drawn.card` equals the initial pool as a multiset. No id appears twice. `shuffleRemaining` leaves `drawn` deep-equal. `reshuffleAll` yields `drawn = []` and the full pool. Inputs are never mutated. `fromDeckRecord(toDeckRecord(d))` deep-equals `d`. With a fixed `random`, every operation is deterministic.

**Implementation sequence:** (1) approve MD-04 and this contract. (2) Implement on a tarot-kit branch with tests, after MW-032 and MW-034 (or in the same 0.4.x line if you prefer fewer releases). (3) Link it into arcana-nyx (MW-029) and wire it into the ribbon Daily Draw (MW-060) for remaining counts and both shuffles. (4) Publish 0.5.0 once the screen works. (5) Adopt in the app, then use it for spreads (MW-080).

**Acceptance:** the invariants above pass. README documents each function with a strict-safe example. The ribbon Daily Draw works on the published version.

### 7.4 Daily Draw persistence contract (MW-005, MD-08)

**Record (v1), one per confirmed daily draw:**

```ts
interface DailyDrawRecordV1 {
  v: 1;
  kind: "daily";
  date: string; // YYYY-MM-DD, the local calendar date in `tz` at confirmation
  tz: string; // IANA timezone used to compute `date`
  confirmedAt: string; // ISO 8601 UTC timestamp
  deckScope: DeckScope; // "full" | "major" | "minor"
  cardId: string; // tarot-kit id
  orientation: CardOrientation;
}
```

- **Storage:** one versioned key, `arcana-nyx-readings`, holding `{ v: 1, records }`: an array of records, newest first, at most one per `date`. "Today's draw" is the record whose `date` equals today's key, so there is no separate copy that can disagree. A store or entry with a higher `v` is never interpreted or overwritten; the app then works for the visit and says so. (Implemented in B-AN-04.)
- **Validation on load:** safe JSON parse. Each record must have a known `cardId`, a valid `orientation` and `deckScope`, a well-formed `date` and `tz`. Invalid records are dropped from history. If today's record is invalid, today is treated as not drawn (proportionate for a local personal app).
- **Migration:** on first load, convert the legacy today key `{date, card}` and the legacy history entries to v1 (ids only, `tz` = current device zone, `confirmedAt` from the legacy data if present or the record date). Write v1. Remove legacy keys only after the v1 write succeeds.
- **Writes:** serialised across tabs with an exclusive Web Lock (`arcana-nyx:daily-draw`). Inside the lock: re-read and re-validate; if a valid record for today exists, do not write and show that record (first confirmed write wins). Otherwise write, read back, wait 250 ms while still holding the lock, and reveal only from a final read. The wait covers browsers that deliver `localStorage` changes between tabs asynchronously. `localStorage` has no compare-and-swap, so without Web Locks the same steps narrow the race but cannot close it. If two writes collide, both tabs converge on the stored draw before revealing; the remaining risk is a write that becomes visible only after the wait.
- **Storage unavailable or full:** the draw works for the session, with a non-blocking notice that it will not be remembered.
- **History cap:** keep the current cap until MW-082. The cap and export are decided with history (AN:DAT-03, MW-084).
- **Data clearing:** MW-075 removes all app keys.
- **Forward compatibility:** the future reading record (MW-082) is expected to generalise this to `{ v, kind: "daily" | "spread", id, …, cards: [{ cardId, orientation, positionId? }] }`. A v1 → v2 migration then maps each daily record to a one-card reading. The v1 shape is kept minimal on purpose, so it does not have to anticipate spread fields.

### 7.5 Day boundary and timezone (MW-007, MD-05)

- **Model:** a calendar day, not a rolling 24 hours. Midnight is the device's local midnight in its current timezone.
- **Today's key** is computed at evaluation time in the current device timezone. A draw is locked if any record has that `date`.
- **Travel:** eastward travel can allow an extra draw, and westward travel can make the next draw wait longer. Both are accepted for a personal app and explained in a one-line note (MW-007).
- **Timezone change:** affects only future evaluations. Existing records keep their `date` and `tz` and are never rewritten.
- **Device clock changes:** not preventable client-side. Accepted (AN 14 §5).
- **Multiple tabs:** each tab evaluates the same key. The `storage` event and the pre-write check (MW-006) keep them consistent.
- **User-configurable reading timezone:** not in the first implementation. Storing `tz` keeps it possible later as an optional preference (default: device timezone).

---

## 8. Implementation batches

Each batch is one reviewable PR (or a short series) in one repository unless stated. **Release** means a package publication.

| Batch       | MW items                                                | Repository | Prerequisites                           | Decisions                             | Release?             | Independent of the other repo?  |
| ----------- | ------------------------------------------------------- | ---------- | --------------------------------------- | ------------------------------------- | -------------------- | ------------------------------- |
| **B-AN-01** | MW-001                                                  | arcana-nyx | —                                       | — (target verified at implementation) | No                   | **Yes**                         |
| B-AN-02     | MW-003, MW-004                                          | arcana-nyx | —                                       | —                                     | No                   | Yes                             |
| B-AN-03     | MW-009, MW-010, MW-011, MW-040                          | arcana-nyx | Roadmap approval (for MW-010)           | —                                     | No                   | Yes                             |
| B-TK-01     | MW-020 (invalid values), MW-021, MW-022, MW-023, MW-026 | tarot-kit  | —                                       | MD-01, MD-02                          | No (lands on `main`) | Yes                             |
| B-TK-02     | MW-024, MW-025                                          | tarot-kit  | B-TK-01                                 | MD-09                                 | No                   | Yes                             |
| B-TK-03     | MW-027                                                  | tarot-kit  | Replacement text                        | MD-11                                 | No (lands on `main`) | Yes                             |
| **R1**      | Publish tarot-kit 0.3.1, images 0.2.2                   | tarot-kit  | B-TK-01, B-TK-02 (B-TK-03 if ready)     | Publication approval                  | **Yes**              | —                               |
| B-X-01      | MW-029                                                  | both       | —                                       | —                                     | No                   | Coordinated (docs + CI guard)   |
| B-AN-04     | MW-005, MW-006, MW-007, MW-008                          | arcana-nyx | —                                       | MD-05, MD-08                          | No                   | **Yes**                         |
| B-AN-05     | MW-064                                                  | arcana-nyx | B-AN-02 (axe baseline)                  | MD-13                                 | No                   | Yes                             |
| B-AN-06     | MW-050                                                  | arcana-nyx | B-AN-01 (measure on the new Next)       | —                                     | No                   | Yes                             |
| B-TK-04     | MW-020 (over-length), MW-030…MW-034, MW-028             | tarot-kit  | R1                                      | MD-03, MD-07, DEC-04, DEC-05, DEC-07  | No                   | Yes                             |
| **R2**      | Publish tarot-kit 0.4.0, images 0.3.0                   | tarot-kit  | B-TK-04, linked app type-check          | Publication approval                  | **Yes**              | —                               |
| B-AN-07     | MW-041, MW-042                                          | arcana-nyx | R2, B-AN-04                             | —                                     | Adopts R2            | No                              |
| B-TK-05     | MW-045                                                  | tarot-kit  | R2 (or same branch), B-X-01             | MD-04                                 | No until R3          | Coordinated with B-AN-08        |
| B-AN-08     | MW-060                                                  | arcana-nyx | B-AN-04, B-AN-05                        | MD-12                                 | Adopts R3            | Starts independently; adopts R3 |
| **R3**      | Publish tarot-kit 0.5.0                                 | tarot-kit  | B-TK-05 proven through B-AN-08 (linked) | Publication approval                  | **Yes**              | —                               |
| B-AN-09     | MW-061, MW-062, MW-063                                  | arcana-nyx | —                                       | —                                     | No                   | Yes                             |
| B-AN-10     | MW-002, MW-070, MW-071, MW-072, MW-075, MW-076          | arcana-nyx | B-AN-01, B-AN-08                        | —                                     | No                   | Yes                             |
| B-AN-11     | MW-073, then MW-074                                     | arcana-nyx | B-AN-10                                 | Deployment approvals                  | Deployment           | Yes                             |

### Batch definitions

**B-AN-01: Next.js security remediation (recommended first batch)**

- **Scope:** MW-001 only. **Expected changes:** `apps/web/package.json` (`next`, `eslint-config-next`), `pnpm-lock.yaml`, possibly scoped `pnpm.overrides` in the root manifest. No source changes are expected. If the upgrade requires any, they are limited to what is needed to build and pass tests, and listed in the PR.
- **Validation:** `pnpm install`; `pnpm check`; `next build`; `pnpm audit --prod` before/after; manual smoke (MW-001 acceptance) in both languages; bundle sizes recorded.
- **Done:** acceptance met, audit delta recorded in the progress log (§14), PR ready for your review. No deployment.

**B-AN-02: Accessibility defects** (MW-003, MW-004; app-only; no release; no package dependency)

| Defect (finding)                                                | Files (`apps/web/src/`)                                                                                                                                               | Change                                                                                                                                                                            |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dialog has no accessible name (UX-01, axe `aria-dialog-name`)   | `components/CardDetailsDialog.tsx`, `components/ImageDescriptionSection.tsx`                                                                                          | `aria-labelledby` on the `Dialog` pointing at the card-name heading (stable id per dialog via `useId`)                                                                            |
| Tabs without tabpanel relationships (UX-01)                     | `components/CardDetailsDialog.tsx` (orientation tabs), `components/CardDetailsTabs.tsx` (section tabs)                                                                | `id` and `aria-controls` on each `Tab`; `role="tabpanel"`, `id` and `aria-labelledby` on the content region                                                                       |
| Heading levels jump (UX-01, axe `heading-order`)                | `components/ImageDescriptionSection.tsx`, `ReadingAspectSection.tsx`, `ContextualMeaningSection.tsx`, `app/[lang]/daily/DailyView.tsx`                                | Keep visual `variant`s; set semantic `component` levels (h2 in dialog/page sections, h3 below)                                                                                    |
| Scroll region not keyboard-focusable (UX-17)                    | `components/CardDetailsTabs.tsx` (scrolling content box)                                                                                                              | `tabIndex={0}`, an accessible label, and a visible focus style                                                                                                                    |
| Focus lost after dialog closes (UX-16)                          | `app/[lang]/daily/DailyView.tsx`, `components/CardDetailsDialog.tsx`                                                                                                  | On close after a draw, move focus to the "View details" button (it exists after the draw); in the Library, verify that MUI returns focus to the triggering card and fix it if not |
| Insufficient contrast (UX-02, axe `color-contrast`)             | `components/CardDetailsTabs.tsx` (inactive section tabs), `components/ImageDescriptionSection.tsx` ("Keyword" caption), `app/AppNavbar.tsx` (inactive language label) | Replace `text.disabled` on meaningful text with `text.secondary` or a theme colour ≥ 4.5:1 on `#090B14`. No palette redesign                                                      |
| Scope buttons don't expose state (UX-03)                        | `app/[lang]/daily/components/DeckScopeSelector.tsx`                                                                                                                   | `aria-pressed` on the scope buttons (keep the current look; a shared `ToggleButtonGroup` is optional)                                                                             |
| Emoji read aloud in tab labels (UX-07)                          | `components/CardDetailsTabs.tsx`, `lib/glossary.ts`                                                                                                                   | Split icon from label so the emoji is `aria-hidden`; the label text is unchanged (copy waits for D-09)                                                                            |
| Language switch with unlinked text labels (UX-15)               | `app/AppNavbar.tsx`                                                                                                                                                   | Link the visible EN/中文 labels to the control (or a two-option toggle) and set `lang` on each label                                                                              |
| Drawn orientation not indicated (UX-11); section resets (UX-06) | `components/CardDetailsDialog.tsx`, `components/CardDetailsTabs.tsx`                                                                                                  | Mark the drawn orientation tab (visually and in its accessible name); key the section state by card only                                                                          |

- **Out of scope:** select-then-confirm (MW-008, B-AN-04), ribbon (MW-060), copy rewrites (D-09), safe-area and layout fixes (MW-061), any redesign.
- **Validation:** `pnpm check`. axe on `/en/daily` (deck, dialog open, after draw), `/en/cards` (grid, dialog open), `/zh` and `/zh/daily`, using the existing local Playwright and axe copies (axe 4.7.0, as in AN 14) unless MD-13 is approved first. Keyboard-only pass: reach and draw a card, switch tabs with arrow keys, scroll the content, close with Escape, confirm where focus lands. Contrast ratios computed for every changed colour. Unit tests where logic changes (focus target, tab ids).
- **Acceptance:** axe reports **0 serious or critical** violations in every state above. The dialog's accessible name is the card name in both languages. Each tab has `aria-controls` that resolves to a `tabpanel`. After closing the daily dialog, `document.activeElement` is the "View details" button. The dialog content can be scrolled with the keyboard. All text that conveys information is ≥ 4.5:1. No visual change beyond the contrast and focus styles.
- **Done:** acceptance met, results recorded in §14, PR merged (subject to MD-14 for the deployment that a merge triggers).
- **Validation as run (2026-12-29):** Playwright and axe 4.14.1 from the project's dev dependencies (MD-13), not the machine-local copies. Focus logic is covered by E2E tests rather than unit tests.

**B-AN-03: App safety net and hygiene.** MW-009, MW-010, MW-011, MW-040. Validation: `pnpm check` on Node 22, output unchanged in both languages. Done: contract test in CI, stale plans archived.

**B-TK-01: Package correctness patch** (MW-020 part 1, MW-021, MW-022, with their tests from MW-023 and docs from MW-026; tarot-kit only; **no publication**)

| Item   | Files (tarot-kit)                                                                                                                                  | Change                                                                                                                                                                                                               |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MW-020 | `packages/tarot-kit/src/helpers/draw.ts`, `packages/tarot-kit/test/draw.test.ts`, `packages/tarot-kit/README.md`                                   | `drawCardsFrom` and `drawCards` throw `RangeError` for a negative, fractional or non-finite `count` (MD-01, 0.3.1 part). `0` returns `[]`. Over-length still clamps, documented as changing to `RangeError` in 0.4.0 |
| MW-021 | `packages/tarot-kit-images/src/index.ts`, new `packages/tarot-kit-images/test/*.test.ts`, `packages/tarot-kit-images/package.json` (`test` script) | `Object.hasOwn(imageMap, id)` in `getImagePath` and `hasImage`. First images tests: prototype keys rejected, every kit id maps to a file that exists, no extra files                                                 |
| MW-022 | `packages/tarot-kit/package.json`, `packages/tarot-kit-images/package.json`, both READMEs                                                          | Add `"default": "./dist/index.js"` to `exports["."]`; add `"./package.json"` to tarot-kit. README "Module format" section stating only what is verified (MD-02)                                                      |
| MW-023 | both `test/` folders                                                                                                                               | Unknown scope, duplicate input, input not mutated, export-surface snapshot for both packages                                                                                                                         |
| MW-026 | both READMEs                                                                                                                                       | Images README corrections (aspect names, sizes, strict-safe examples); kit README: data order, id stability, `zh` = Traditional Chinese, input contract                                                              |

- **Out of scope:** freezing data (MW-032), constants and guards (MW-030), over-length `RangeError` (0.4.0), release workflow (B-TK-02), data corrections (B-TK-03), licence files (deferred).
- **Validation:** `pnpm check` in tarot-kit (format, typecheck, tests) and the existing CI steps (JSON export, Python validator). A **manual** pack-and-import check until MW-024 automates it: `pnpm pack` both packages, install the tarballs into a temporary fixture, then (1) ESM `import` on Node 22 and 24; (2) `require()` and `require.resolve()` on the same versions, recording exactly which succeed (OI-04); (3) a strict `tsc` type-check with `moduleResolution` `bundler` and `nodenext`. Arcana Nyx `pnpm check` against the packed tarballs in a throwaway worktree.
- **Acceptance:** `drawCardsFrom(cards, x)` throws `RangeError` for −1, −2, 2.5, `NaN`, `Infinity` and `-Infinity`; returns `[]` for 0; returns `n` unique cards for 1 ≤ `n` ≤ length; returns all cards for length + 1 (unchanged in 0.3.x). `hasImage("constructor") === false`, `getImagePath("__proto__") === undefined`. `require.resolve` succeeds; `require()` succeeds on each Node version where it was observed to, and the README names only those versions. ESM import and the app are unaffected.
- **Done:** merged to tarot-kit `main` with CI green. **Not published.** Release R1 waits for B-TK-02 and your publication approval.
- **Approved scope (2026-12-29):** MW-020 part 1, MW-021 and MW-022, with their tests and documentation. The remaining MW-023 and MW-026 items in the table above were not part of the approval and stay open.

**B-TK-02: Release readiness.** MW-024, MW-025. Validation: the artefact check fails with MW-022 reverted. Done: the release checklist exists, and backfill tags are prepared (pushing them needs your go-ahead).

**B-TK-03: Data integrity corrections.** MW-027. Validation: the duplicate-check test, a diff limited to the named fields, and a visual check of the three cards in the linked app. Done: merged, ready for the next patch release.

**R1: first coordinated release.** Steps in §9.3. App follow-up: bump the lockfile to 0.3.1/0.2.2 (optional; the contract test must pass).

**B-X-01: Co-development workflow.** MW-029. Done: documented steps work end to end, and the CI guard fails on a committed link.

**B-AN-04: Daily Draw reliability** (MW-005…MW-008; app-only; **approved 2026-12-29; implemented, in review: PR #7**). MD-05 and MD-08 approved.

| Item             | Files (`apps/web/src/`)                                                                                 | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MW-005 records   | `lib/storage.ts` (rewritten as `lib/daily/records.ts` + `lib/daily/storage.ts`), `test/storage.test.ts` | v1 record as §7.4, one key `arcana-nyx-readings-v1` (array, newest first, one record per `date`, cap 30 as today). Restore cards only through `getCardById`. Validators for id, orientation, scope, `date` (YYYY-MM-DD), `tz` (accepted by `Intl.DateTimeFormat`), `confirmedAt` (ISO)                                                                                                                                                                                                                                                                                                                                          |
| MW-005 migration | same                                                                                                    | On load, if the v1 key is absent: convert legacy `arcana-nyx-daily-draw` (`{date, card}`) and `arcana-nyx-daily-history` (`{date, cardId, orientation, deckScope}`) to v1. Use `tz` = current zone and `confirmedAt` = the record's local noon (legacy data has no time), and mark migrated records `migrated: true`. Write v1, read it back, then remove the legacy keys. Invalid legacy entries are dropped; valid ones are always kept. Corrupt JSON in any key never throws. A record with an unknown `v` (a newer version) is left untouched and not overwritten, and the app treats storage as read-only for that session |
| MW-006 commit    | `lib/daily/commit.ts`                                                                                   | `commitDailyDraw(candidate)`: inside `navigator.locks.request("arcana-nyx:daily-draw", {mode: "exclusive"})`, re-read and validate. If a valid record for today exists, return it unchanged (**first confirmed draw wins**). Otherwise write, read back, and return the stored record. Without Web Locks: the same re-read-before-write, then a read-back. If the stored record for today differs from ours (a lost race), adopt the stored one. Both tabs converge on the single stored record, and no tab ever shows a draw that is not in storage                                                                            |
| MW-006 sync      | `app/[lang]/daily/DailyView.tsx`, new `useDailyDraw` hook                                               | Re-evaluate on the `storage` event, `visibilitychange`, `focus`, and a timer to the next local midnight (re-armed after each evaluation). Tab B shows tab A's draw without reload                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| MW-007           | same, `lib/glossary.ts`                                                                                 | `date` computed in the device zone at evaluation; `tz` stored; existing records never rewritten. One-line note (EN/ZH): the draw resets at local midnight on this device                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| MW-008           | `DailyDeckGrid`, `DailyView.tsx`, `lib/glossary.ts`                                                     | Tap or Enter selects (visible state, changeable, radio-group semantics, announced). A Confirm button commits through `commitDailyDraw` and reveals. Selection is never persisted                                                                                                                                                                                                                                                                                                                                                                                                                                                |

- **Out of scope:** reading history UI beyond the current panel, journalling, spreads, the ribbon (MW-060), a configurable timezone, package changes.
- **Storage unavailable or full:** the draw works for the session, with a non-blocking notice (EN/ZH).
- **Accepted edge cases (MD-05):**
  - eastward travel can allow an extra draw, and westward travel delays the next one;
  - device clock changes are not prevented;
  - a timezone change never alters existing records;
  - without Web Locks (very old browsers), two tabs confirming in the same moment can both briefly reveal, then converge on one stored draw.
- **Validation:**
  - unit tests with injected storage, lock and clock: every legacy shape, corrupt JSON, unknown version, tampered id and orientation, storage throwing, lock granted and lock unavailable, concurrent commits (two commits interleaved through a fake lock, and the same without one), midnight with fake timers, timezone change;
  - Playwright: two pages in one context confirming at once leaves exactly one record, and both show it; the clock moved past midnight frees the deck without reload; select, change and confirm by keyboard; a legacy-format fixture in `localStorage` restores after upgrade;
  - the existing smoke and axe suites, EN and ZH, desktop and mobile.
- **Acceptance:** every MW-005…MW-008 acceptance; AN 14 §1 reproductions reversed; no draw is lost for existing users (fixture of the current format); axe 0 serious or critical.
- **Done:** PR merged with your approval (production deployment per MD-14) and validated in production.

**B-AN-05: Test harness.** MW-064. Done: E2E and axe in CI, including the multi-tab and midnight specs.

**B-AN-06: Bundle measurement and Home.** MW-050. Done: before/after measurements in the PR and in §14. The outcome decides MD-06 (D-11).

**B-TK-04: API hardening.** MW-020 (over-length), MW-030…MW-034, optional MW-028. Validation: type tests, export snapshot, artefact check, linked app type-check and `pnpm check`. Done: merged, changelog with migration notes, ready for R2.

**R2 / B-AN-07: 0.4.0 release and adoption.** Steps in §9.3; then MW-041 and MW-042.

**B-TK-05 / B-AN-08 / R3: Deck state with the ribbon.** Build both against each other through the link. Publish 0.5.0 when the ribbon works on the linked build. Then the app adopts the published version. Done: §7.3 and MW-060 acceptance.

**B-AN-09…B-AN-11:** per the MW acceptance criteria. B-AN-11 runs only with your deployment approvals.

### Independent workstreams

- **App, no package dependency:** B-AN-01, B-AN-02, B-AN-03, B-AN-04, B-AN-05, B-AN-06, B-AN-09, B-AN-10. MW-060 can start on the current state model.
- **Package, no app decision:** B-TK-01, B-TK-02, B-TK-03 (needs only the replacement text), B-TK-04.
- **Coordinated:** B-X-01, B-AN-07 (after R2), B-TK-05 with B-AN-08 (R3).

---

## 9. Package release and application adoption strategy

### 9.1 Change types

| Type                        | Examples                                                  | Needs publication? | How the app tests it                                       |
| --------------------------- | --------------------------------------------------------- | ------------------ | ---------------------------------------------------------- |
| Package-only, repo/CI       | MW-023, MW-024, MW-025, MW-028                            | No                 | Not needed                                                 |
| Package-only, published     | MW-020, MW-021, MW-022, MW-026, MW-027                    | Yes (patch)        | Contract test after the lockfile bump                      |
| Application-only            | MW-001…MW-011, MW-040, MW-050, MW-060…MW-076              | No                 | App CI                                                     |
| Coordinated                 | MW-030/031 → MW-041; MW-034 → MW-042; MW-045 → MW-060/080 | Yes (minor)        | Local link during development; published version on `main` |
| Testable through local link | MW-032 (type impact), MW-045, MW-034                      | Before publication | Linked build, app `pnpm check`, manual pass                |

### 9.2 Local integration workflow (MW-029)

1. In tarot-kit: build in watch mode (`tsc -w`), because exports point to `dist/`.
2. In arcana-nyx `apps/web`: link the local package (`pnpm link` or an uncommitted `pnpm.overrides` entry with `link:`). The exact command is confirmed for the installed pnpm version (OI-07). Turbopack resolution of a package outside the project root is checked and documented (OI-02).
3. Iterate. Run the app's `pnpm check` and a manual pass of affected screens in both languages.
4. **Before publication:** install the **packed tarball** from MW-024 into a throwaway arcana-nyx worktree and run `pnpm check`. This tests the real artefact, not the link.
5. Unlink before committing. The CI guard rejects any committed `link:`, `file:` or `workspace:` specifier or override.

### 9.3 Release sequence (each release)

1. Scope and acceptance criteria approved (batch approval).
2. Package changes implemented on a branch, with tests.
3. Package-level validation: `pnpm check` (format, typecheck, tests).
4. Artefact validation: MW-024 pack-install-import check. Tarball installed in a throwaway app worktree.
5. Version bump, `CHANGELOG.md` entry (with migration notes for breaking 0.x changes), tag prepared.
6. **Your explicit publication approval.**
7. Publish, push the tag.
8. Adopt in Arcana Nyx: bump the range if needed, `pnpm install`, commit the lockfile, then the adoption work.
9. Consumer and end-to-end validation: app CI (contract test, E2E), manual Daily Draw and Library check in both languages.
10. Record the published version and closed MW items in §14.

### 9.4 Rules

- Approval of a batch authorises that batch's implementation only. **Commits, pushes, tags, publications and deployments each need your go-ahead**, unless you give it as part of the batch approval.
- **Workflow (MD-14, approved 2026-12-29):** approved batches may be committed to feature branches, and those branches pushed to GitHub. The login-protected Vercel previews that such pushes trigger are accepted. Pull requests may be opened after validation. **Merging into `main` needs explicit approval**, and that approval also authorises the automatic production deployment the merge triggers. No direct pushes to `main` unless specifically authorised. **npm publication** and **changes to the Vercel deployment configuration** each need separate explicit approval. Each repository's `CLAUDE.md` restates these rules.
- Every adopted release is tagged and has a changelog entry.
- The app uses caret ranges plus the lockfile plus the contract test (MD-10).
- No `link:`, `file:` or `workspace:` specifiers on `main`.
- Breaking 0.x changes are grouped into one minor release (0.4.0) and come with migration notes.
- Not every improvement needs a release. Repository, CI and test changes do not.

### 9.5 Planned releases

| Release | Packages                                | Contents                                                         | Type                    | App action                              |
| ------- | --------------------------------------- | ---------------------------------------------------------------- | ----------------------- | --------------------------------------- |
| R1      | tarot-kit 0.3.1, tarot-kit-images 0.2.2 | MW-020 (invalid values), MW-021, MW-022, MW-026, MW-027 if ready | Patch                   | Lockfile bump (optional); contract test |
| R2      | tarot-kit 0.4.0, tarot-kit-images 0.3.0 | MW-020 (over-length), MW-030…MW-034                              | Minor (breaking in 0.x) | `^0.4.0`, type-check, MW-041, MW-042    |
| R3      | tarot-kit 0.5.0                         | MW-045 deck state                                                | Minor (additive)        | Ribbon `DeckState`; spreads             |
| Later   | 1.0.0                                   | After deck state has shipped in a spread feature                 | Major                   | Deferred (MW-090)                       |

---

## 10. Testing and technical release readiness

### 10.1 Package testing (tarot-kit)

| Kind                     | Content                                                                                   | Work item              |
| ------------------------ | ----------------------------------------------------------------------------------------- | ---------------------- |
| Unit                     | Every public helper, including empty and over-length input                                | MW-020, MW-023         |
| Invalid input            | Counts, unknown scopes, prototype keys, out-of-range probabilities and indexes            | MW-020, MW-021, MW-034 |
| Domain invariants        | Shuffle preserves the multiset and does not mutate input. Deck-state properties (§7.3)    | MW-023, MW-045         |
| Dataset integrity        | 78 cards, 22/56, unique ids and (suit, number), EN+ZH present, cross-card duplicate check | MW-027, MW-028         |
| Image mapping and assets | Every id maps to an existing file, no extras, uniform dimensions, own-property lookup     | MW-021                 |
| Type-level               | Types derived from constants; readonly outputs                                            | MW-030, MW-032         |
| Public API contract      | Export-surface snapshot for both packages                                                 | MW-023                 |
| Build and artefact       | Pack, install into a fixture, ESM import, `require`, strict type-check                    | MW-024                 |

### 10.2 Application testing (arcana-nyx)

| Kind                       | Content                                                                          | Work item              |
| -------------------------- | -------------------------------------------------------------------------------- | ---------------------- |
| Package consumer contract  | 78 cards, images present, expected exports                                       | MW-009                 |
| Persistence and migration  | v1 validation, legacy migration, storage unavailable                             | MW-005                 |
| Multi-tab                  | `storage` event, pre-write check (unit); two-tab E2E                             | MW-006, MW-064         |
| Midnight rollover          | Fake timers (unit); Playwright clock (E2E)                                       | MW-006, MW-064         |
| Selection and confirmation | Select/change/confirm writes once; reload restores                               | MW-008, MW-064         |
| Daily Draw restoration     | Reload and reopen show the recorded result in both languages                     | MW-005, MW-064         |
| Card Library               | Filters, counts, dialog sections, language switch                                | MW-064                 |
| Accessibility              | axe in E2E (current version); keyboard-only flows; manual screen-reader pass     | MW-064, MW-076         |
| Responsive                 | 390 px profile (Chromium and WebKit in Playwright); real devices                 | MW-064, MW-076         |
| End-to-end workflows       | Daily Draw, Library, language; later spreads and history                         | MW-064                 |
| Performance                | `next build` sizes and the AN 14 throttled profile before/after relevant changes | MW-001, MW-050, MW-060 |

### 10.3 Known validation gaps

No physical iOS or Android device test. No real iOS Safari (WebKit) run. No screen-reader test. axe 4.7.0 only. No Lighthouse or field data. No INP on a device. pytest in tarot-kit not run locally (CI runs it). These close in MW-064 and MW-076. Enterprise-scale infrastructure (device farms, visual regression services, load testing) is not proposed.

### 10.4 Technical release readiness (Phase 4 exit)

**Preview deployment (MW-073):** MW-001 done; `pnpm check` and E2E green; no secrets in the repository; your deployment approval.

**Public production (MW-074), in addition:**

- [ ] MW-003, MW-004: axe serious violations = 0; keyboard-only Daily Draw and Library.
- [ ] MW-005…MW-008: Daily Draw rules verified (unit and E2E).
- [ ] MW-070: security headers and CSP active, no console violations.
- [ ] MW-071, MW-072: metadata, icons, error boundaries.
- [ ] MW-075: privacy note and clear-data control.
- [ ] MW-076: real-device, WebKit and screen-reader checklist complete.
- [ ] `pnpm audit --prod` reviewed; remaining advisories documented.
- [ ] Performance re-measured on the preview; no regression against the AN 14 baseline.
- [ ] Rollback documented and rehearsed once on the preview.
- [ ] Your separate approval for public production. (This roadmap does not decide what that approval must cover beyond the technical items above.)

---

## 11. Decision and approval register

### 11.1 Status of existing decisions

| ID     | Status                                          | Summary                                                                                       | Effect here                         |
| ------ | ----------------------------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------- |
| D-01   | **Approved in principle** (you)                 | Separate repositories, published npm consumption; local workflow finalised after the TK audit | §3; finalised through MW-029 (§9.2) |
| D-02   | **Deferred** (licensing)                        | Provenance and licensing                                                                      | §12.1                               |
| D-03   | **Revised order** (you)                         | Reliability → Daily Draw → multi-card → history → journalling → Nyx → expansion               | §7.1, C13                           |
| D-04   | **Approved in principle** (you)                 | Local-first, versioned schemas, future migration and sync in mind                             | MW-005, §7.4, MD-08                 |
| D-05   | **Revised** (you)                               | Overlapping horizontal or gently curved ribbon. Radial fan not approved                       | MW-060, MD-12                       |
| D-06   | **Revised** (you)                               | Engine supports both shuffle modes; workflows choose                                          | MW-045, C2                          |
| D-07   | **Approved in principle** (you)                 | Upright-only vs upright/reversed                                                              | MW-034, MW-042, MD-07               |
| D-08   | **Approved in principle** (you)                 | Vercel; preview separate from production. Deployment policy: MD-14 (a), approved 2026-12-29   | MW-073, MW-074                      |
| D-09   | **Deferred** (you)                              | Nyx identity before any copy rewrite                                                          | MW-085                              |
| D-10   | **Approved in principle** (you)                 | Consumed only on explicit confirm and reveal                                                  | MW-008, MW-006                      |
| D-05a  | Open                                            | Ribbon geometry                                                                               | **MD-12**                           |
| D-07a  | Open                                            | Orientation ownership                                                                         | **MD-07**                           |
| D-10a  | Open                                            | Day boundary and timezone                                                                     | **MD-05**                           |
| D-11   | Open                                            | Package export shape                                                                          | **MD-06**                           |
| D-12   | **Deferred** (licensing)                        | Already-published versions                                                                    | §12.1                               |
| DEC-01 | **Deferred** (licensing; = D-02)                |                                                                                               | §12.1                               |
| DEC-02 | **Approved** (MD-01 (c), 2026-12-29)            | Invalid count semantics                                                                       | MW-020; B-TK-01, B-TK-04            |
| DEC-03 | Open                                            | Freeze and readonly                                                                           | **MD-03**                           |
| DEC-04 | Open (TK recommendation: remove)                | Remove `TarotCard.image?`                                                                     | MW-033; needed for B-TK-04          |
| DEC-05 | Open (TK recommendation: consolidate)           | Python validator                                                                              | MW-028; optional                    |
| DEC-06 | Semantics **merged into D-06**; location open   | Deck state in the package                                                                     | **MD-04**                           |
| DEC-07 | Open (TK recommendation: keep strings + helper) | Phrase representation                                                                         | MW-031; needed for B-TK-04          |
| DEC-08 | Open                                            | Release tooling                                                                               | **MD-09**                           |
| DEC-09 | Open                                            | Version range policy                                                                          | **MD-10**                           |
| DEC-10 | Deferred                                        | 1.0.0 target                                                                                  | MW-090                              |

Other preferences you have expressed and that this roadmap follows: you are satisfied with the card text (no rewording for quality); interactive card selection is kept; no radial fan without your approval; Nyx copy waits for the D-09 brief.

### 11.2 Decisions needed for the first implementation batches

New recommendations requiring approval. **Approved 2026-12-29:** MD-01 (c), MD-02 (a), MD-13 (scoped to Playwright and axe) and MD-14 (a). MD-05 and MD-08 have a proposed direction from you (2026-12-29) and are confirmed with B-AN-04.

**MD-01 Draw-count input contract** (DEC-02; MW-020). **Approved: (c), 2026-12-29.**

- **Context:** `drawCardsFrom(cards, -2)` returns 76 cards; fractions truncate silently; over-length counts clamp.
- **Options:** (a) throw `RangeError` for everything invalid, in 0.4.0; (b) clamp everything (negatives and `NaN` → 0, floor fractions), patch; (c) **split**: invalid values throw now, over-length throws in 0.4.0.
- **Recommended: (c).** Final contract: `count` must be an integer with `0 ≤ count ≤ available`. Negative, fractional, `NaN` and `±Infinity` throw `RangeError` from **0.3.1** (a defect fix; no known consumer passes such values). `0` returns `[]`. Over-length keeps clamping in 0.3.x (documented as changing) and throws `RangeError` from **0.4.0**. Deck-state functions (MW-045) use the same rule from the start.
- **Rationale:** errors expose spread-count bugs instead of returning wrong cards. One end-state rule for every draw API. **Trade-off:** one documented behaviour change across two releases. **Deferral:** B-TK-01 can ship MW-021/022 without MW-020.
- **Your proposed direction (2026-12-29):** negative, fractional and non-finite counts throw `RangeError`; zero returns `[]`; valid positive integers draw that many; over-length throws `RangeError` under the hardened contract. This matches (c).
- **Compatibility and release split:**
  - **Patch 0.3.1 (invalid values):** today a negative count silently returns the wrong cards (−2 → 76) and a fraction is silently truncated. No caller can rely on that output being correct, so turning it into an error is a defect fix. Risk: a consumer passing an unvalidated computed count gets an exception instead of a wrong result. The only known consumer (Arcana Nyx) passes no counts. A caret range `^0.3.0` picks up 0.3.1 automatically, which is acceptable for a defect fix.
  - **Minor 0.4.0 (over-length):** clamping to the deck size is documented, tested behaviour (`draw.test.ts`) that a caller could reasonably rely on ("draw up to 10"). Changing it is a behaviour change, so it goes into 0.4.0, the release that already collects 0.x breaking changes, with a changelog migration note. On 0.x, `^0.3.0` does **not** accept 0.4.0, so no consumer gets it without an explicit bump.

**MD-02 Module format** (TK-005; MW-022). **Approved: (a), 2026-12-29.**

- **Options:** (a) ESM-only plus `default` condition and `./package.json` export; (b) dual ESM + CJS build; (c) leave as is.
- **Recommended: (a).** Supported runtimes: modern browsers through bundlers, Next.js/Vite/webpack, and Node versions with `require(esm)` (OI-04 confirms which). No CJS build: it doubles the output and has no known consumer. **Deferral:** low cost; `require` keeps failing for CJS tooling.
- **Your proposed direction (2026-12-29):** ESM-first with a `default` condition; no CommonJS build without a demonstrated consumer; document and test runtime and resolution behaviour; claim no CommonJS compatibility beyond what is verified. This matches (a).
- **What the README may claim** (after B-TK-01 validation): "ESM-only. Works with `import` on [the Node versions tested] and in bundlers ([the bundlers tested]). `require()` works on Node versions with `require(esm)` support: [the versions B-TK-01 actually tested]. There is no CommonJS build." The pack-install-import check (MW-024) keeps testing those cases on every PR.

**MD-05 Day-boundary policy** (D-10a; MW-007, §7.5). **Approved: (a), 2026-12-29.** A rolling 24-hour limit is not approved; a configurable reading timezone is deferred.

- **Options:** (a) device-local calendar day, record `tz`, accept travel effects; (b) a fixed "home" timezone, user-configurable; (c) rolling 24 hours.
- **Recommended: (a)**, with a configurable reading timezone kept possible later (stored `tz`). **Rationale:** matches the "daily" ritual and is proportionate for a local app. **Deferral:** blocks only MW-007 (MW-005/006 can use (a) as an interim default).
- **Approved direction (2026-12-29):** device-local calendar day; each draw records its timezone, timestamp (`confirmedAt`) and local date; midnight rollover and focus-based revalidation; existing records are preserved when the timezone changes; a user-configurable reading timezone is deferred unless a need is demonstrated. This matches (a) and §7.5.

**MD-08 Persistence schema** (D-04 detail; MW-005, §7.4). **Approved: (a), 2026-12-29**, with Web Locks for multi-tab coordination subject to a defined fallback where the API is unavailable.

- **Options:** (a) the minimal v1 daily record in §7.4, generalised later with a migration; (b) design the full reading record now.
- **Recommended: (a).** Spread requirements are not set yet. A v1 → v2 migration is cheap with versioned records.
- **Approved direction (2026-12-29):** versioned, id-based records; validated card ids and orientations; migration and corrupted-data handling; real concurrent-write protection across tabs (not only post-write UI sync); compatible with future history without building the reading system now. This matches (a). §7.4 and MW-006 now specify an exclusive Web Lock around read-check-write for the concurrency part.

**MD-14 Vercel automatic deployments** (D-08; MW-073, MW-074). **Approved: (a), 2026-12-29**, with the workflow in §9.4. B-AN-01 was the first merge under it.

- **Context:** the Vercel GitHub integration deploys every push to `main` to public production (`arcana-nyx.vercel.app`) and every branch push to an SSO-protected preview. The live site runs Next.js 16.2.4, which is affected by the SEC-01 advisories. Your rule is "no deployment without explicit approval", but under this setup a merge **is** a production deployment.
- **Options:**
  - (a) **Treat each merge to `main` as a production deployment that needs your approval**, given with the merge. Previews from branch pushes are accepted as part of approved pushes (they are behind Vercel SSO).
  - (b) **Disable automatic production deployments** (Vercel project setting, changed by you in the dashboard, or `git.deploymentEnabled` in a `vercel.json`, which is a repository change needing its own approval). Merges stop deploying, and production is promoted manually.
  - (c) **Take the site offline** until Phase 4 (remove the production domain or pause the project).
- **Recommended: (a) now, with the B-AN-01 merge approved as a production deployment.** The public site is currently running a version with 38 known advisories; deploying 16.5.3 lowers its exposure. Revisit (b) in Phase 4 if you want production promotion separated from merging.
- **Deferral:** no merge to `main` is possible without deploying, so B-AN-01 and every later app batch stays unmerged.

**MD-13 Test tooling dev dependencies** (MW-064). **Approved 2026-12-29**, limited to the necessary dependencies: `@playwright/test` 1.66.1 and `@axe-core/playwright` 4.14.1 (exact pins), Chromium only, local and CI commands documented in the README. Testing Library, jsdom, coverage and WebKit are not added; propose them with B-AN-05 if needed.

- **Recommended:** add `@playwright/test`, `@axe-core/playwright`, `@testing-library/react`, `@testing-library/user-event`, `jsdom` and `@vitest/coverage-v8` as dev dependencies. Run Chromium and WebKit projects in CI. **Deferral:** multi-tab and midnight stay covered by unit tests only.

### 11.3 Decisions needed later (before their batches)

**New 2026-12-29:**

- **MD-15 Node.js runtime pin: approved 2026-12-29, option (a).** `.nvmrc` (22) is development guidance only. There is no `engines` field, and any change to the production Node runtime needs separate approval. Node versions in use:
  - local development: 24.13; validation also on 22.24;
  - Arcana Nyx CI: 22;
  - tarot-kit CI: 22 for checks, 22 and 24 for package artefacts;
  - production (Vercel): **not verified from here**. It is set in the Vercel project settings, which this workflow cannot read, and there is no `engines` field to override them.
- **R1 publication** (tarot-kit 0.3.1, images 0.2.2). The release candidate is tarot-kit PR #4 (§14.7). It needs approval to merge, approval to publish, and approval to push the tags, including any historical tags.
- **MW-008 in B-AN-04:** decided 2026-12-29; it stays in the batch.

| ID     | Decision (source)                                                        | Options                                                                                                                                       | Recommended                                                                                                                                                                                 | Affects                | Needed before | If deferred                                   |
| ------ | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------------- | --------------------------------------------- |
| MD-03  | Immutable data (DEC-03)                                                  | (a) deep-freeze at load + readonly types; (b) readonly types only; (c) defensive copies on every call                                         | **(a).** Runtime protection for all consumers, no per-call copying cost, filters return new arrays of frozen cards. Breaking for mutating code (0.4.0)                                      | MW-032, MW-045         | B-TK-04       | Accidental mutation stays possible            |
| MD-04  | Deck-state location and contract (DEC-06, D-06)                          | (a) package, §7.3 contract; (b) app first, upstream later                                                                                     | **(a)** (C1, C15)                                                                                                                                                                           | MW-045, MW-060, MW-080 | B-TK-05       | Spreads blocked                               |
| MD-06  | Package export shape (D-11)                                              | (a) no subpaths now, measure after MW-050; (b) `/meta`, `/meanings/{lang}` subpaths; (c) per-card JSON                                        | **(a).** Revisit (b) only if card data in client bundles remains above an agreed budget after MW-050                                                                                        | MW-051                 | After B-AN-06 | None: decision follows measurement            |
| MD-07  | Orientation ownership (D-07a)                                            | (a) package option + app preference + workflow override; (b) app-only post-processing                                                         | **(a):** the package offers `reversedProbability` (0…1, default 0.5) and injectable `random`. The app stores `reversals: boolean` (default on) and passes 0 or 0.5. A workflow may override | MW-034, MW-042         | B-TK-04       | Upright-only mode waits                       |
| MD-09  | Release tooling (DEC-08) **(a) applied in B-TK-02 per your instruction** | (a) manual CHANGELOG + tags + scripted checks; (b) Changesets; optional `publint`/ATTW                                                        | **(a)** now (C5). `publint` optional                                                                                                                                                        | MW-024, MW-025         | B-TK-02       | No R1 publication                             |
| MD-10  | Version range policy (DEC-09)                                            | (a) caret + lockfile + contract test; (b) exact pins                                                                                          | **(a)** (C4)                                                                                                                                                                                | §9.4                   | R1 adoption   | None                                          |
| MD-11  | Death replacement text (CNT-04)                                          | (a) you write the text; (b) a draft is prepared for your approval                                                                             | Your choice. A draft must keep the structure, style and length of other cards                                                                                                               | MW-027                 | B-TK-03       | Death keeps showing Judgement's contexts      |
| MD-12  | Ribbon visual direction (D-05a)                                          | (a) straight horizontal overlapping ribbon, scroll on narrow screens; (b) gently curved; (c) both, via a curvature parameter chosen on device | **(c):** build the straight ribbon as the baseline with a tunable curvature, and choose from a preview or screenshots on a real phone. No fixed dimensions or timings until then            | MW-060                 | B-AN-08       | Daily Draw stays a grid (with select/confirm) |
| DEC-04 | Remove `TarotCard.image?`                                                | Remove in 0.4.0 · deprecate only                                                                                                              | Remove (unused)                                                                                                                                                                             | MW-033                 | B-TK-04       | Field stays                                   |
| DEC-05 | Python validator                                                         | Consolidate into Vitest · keep                                                                                                                | Consolidate                                                                                                                                                                                 | MW-028                 | Optional      | Two toolchains stay                           |
| DEC-07 | Phrase representation                                                    | Strings + `getPhrases` · `string[]`                                                                                                           | Strings + helper                                                                                                                                                                            | MW-031                 | B-TK-04       | Helper waits                                  |

### 11.4 Product decisions deferred to their phase

Not requested now: spread set and order (MW-080/081), whether in-progress readings can be resumed (§7.3), history cap and export format (MW-082/084), journal scope (MW-083), D-09 Nyx brief (MW-085), quiz (MW-086), accounts and sync (MW-087), PWA and extra decks (MW-088), 1.0.0 (MW-090).

---

## 12. Deferred and rejected recommendations

### 12.1 Deferred licensing and provenance matters (out of the active register)

Kept as recorded. **Not resolved, rejected or approved.** None is a prerequisite for any active work item.

| ID                                      | Matter                                                | Source        |
| --------------------------------------- | ----------------------------------------------------- | ------------- |
| AN:CNT-01 / TK-012                      | Text provenance and licence                           | 12; AUDIT §15 |
| AN:CNT-03                               | Image titles and public-domain status by jurisdiction | 07            |
| AN:CNT-07                               | Image source and edition                              | 10 §3; 12 §3  |
| D-02 / DEC-01                           | Provenance and remediation path                       | 09, 10; TK §9 |
| D-12                                    | Handling of already-published versions                | 10 §5         |
| WI-01                                   | LICENSE / NOTICE files and any content remediation    | TK §5         |
| AN 15 §5 "Public production after D-02" | Release gating on licensing                           | 15 (see C6)   |
| CNT-05 wider text scan                  | Wider text scan beyond the confirmed Emperor error    | 10 §3         |

### 12.2 Deferred (non-licensing)

| Item                                               | Reason                                                       | Revisit when                          |
| -------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------- |
| MW-051 modular exports, `sideEffects` flag         | No measured need yet                                         | After MW-050 (MD-06)                  |
| MW-052 WebP/AVIF images                            | Depends on Vercel image optimisation in practice             | After MW-073                          |
| Spread templates and reading schema in the package | One consumer, no stable layouts                              | After MW-080 ships                    |
| Seeded PRNG in the package                         | MW-034 makes RNG injectable; replay not required             | If reading replay is approved         |
| Rename `zh` to `zh-Hant`                           | Breaking for every consumer; documentation suffices (MW-026) | A breaking release with other reasons |
| MW-089 EN/ZH phrase parity, keyword collisions     | Optional; you are satisfied with the text                    | With the quiz (MW-086)                |
| User-configurable reading timezone                 | Not needed for the first implementation (MD-05)              | After MW-082                          |
| `BroadcastChannel` for tabs                        | The `storage` event is enough for same-origin tabs           | If a non-storage sync need appears    |
| Daily Draw holding a `DeckState`                   | Optional until the ribbon uses remaining counts              | MW-060                                |
| MW-085…MW-088, MW-090                              | Product decisions                                            | Their phases                          |

### 12.3 Rejected

| Recommendation                                                 | Reason                                                      |
| -------------------------------------------------------------- | ----------------------------------------------------------- |
| Return to a monorepo                                           | No demonstrated benefit; MW-029 removes the friction (D-01) |
| Dual ESM/CJS build                                             | A `default` condition is enough (MD-02)                     |
| Random-draw helpers for Daily Draw                             | The user chooses the card (your instruction)                |
| Move `glossary.ts` UI labels into the package                  | Product copy, not domain data                               |
| Radial fan                                                     | Not approved (D-05)                                         |
| `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/ROADMAP.md` | Redundant with this document (C11)                          |
| Exact version pins in the app                                  | Caret + lockfile + contract test is sufficient (MD-10)      |
| General editorial rewrite of card text                         | Not approved; only MW-027 targeted corrections              |

### 12.4 Not applicable

TK-110 (positive finding: mode 1 used correctly). SEC-01 advisories assessed as not applicable in AN 11 (Windows, `use cache`, Pages Router, Server Actions, rewrites, remote images) need no separate action beyond MW-001.

---

## 13. Outstanding technical investigations

Short, targeted checks done inside the work items that need them. Not a new audit.

| ID    | Question                                                                                                                        | Resolve in                       | Method                                                    |
| ----- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------- |
| OI-01 | Latest 16.5.x patch and any new advisory against it at implementation time                                                      | MW-001                           | npm registry and GitHub Advisory Database                 |
| OI-02 | Does Turbopack (dev and build) resolve a linked package outside the project root, and does it need `turbopack.root` or similar? | MW-029                           | Try the link workflow once                                |
| OI-03 | One bundle baseline: per-route first-load JS and card-data chunk size (resolves 152 vs 160 KB)                                  | MW-050 (and MW-001 before/after) | `next build` output and chunk inspection                  |
| OI-04 | **Answered 2026-12-29:** `require(esm)` works on 22.24 and 24.13, not on 20.11 (MW-022 result); checked in CI by MW-024         | MW-022                           | Run on the Node versions in CI and locally                |
| OI-05 | Scroll-versus-tap behaviour and frame rate of a 78-card overlapping ribbon on iOS Safari and a mid-range Android                | MW-060, MW-076                   | Prototype on real devices                                 |
| OI-06 | axe results with a current axe-core version                                                                                     | MW-064                           | Rerun the AN 14 pages                                     |
| OI-07 | Current `pnpm link` behaviour (does it write overrides to manifests?)                                                           | MW-029                           | Read pnpm docs for the installed version; try on a branch |
| OI-08 | Any other npm consumers of the packages (affects how cautious 0.4.0 must be)                                                    | Before R2                        | npm download stats and dependents (read-only)             |
| OI-09 | Whether the 16.5.x upgrade changes `experimental.globalNotFound` behaviour                                                      | MW-001                           | Build and request an unknown route in both languages      |

---

## 14. Progress tracking

Update this section as work proceeds. Keep it short: one row per item, details in PRs.

### 14.1 Status values

`Not started` · `Approved` · `In progress` · `In review` · `Done` · `Blocked (reason)` · `Deferred` · `Rejected`.

A work item is **Done** when its acceptance criteria are met and automated where possible, `pnpm check` passes in the affected repositories, docs and changelog are updated, any package change is published and adopted per §9.3, and the source finding IDs are listed as closed below.

### 14.2 Batch tracker

| Batch   | MW items                                                   | Approval                                                                  | Status                                                | PR / commit                                                         | Release                            | Notes                                                                                                          |
| ------- | ---------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| B-AN-01 | MW-001                                                     | 2026-12-28; merge and deployment 2026-12-29                               | **Done:** merged, deployed, validated                 | PR #2, `a6b700c`, merge `f2bf82b`                                   | Production deployment `8924566682` | Production smoke 16/16 (EN, ZH; desktop, mobile). Overrides in §6.3 (MW-001); dev-only advisories under MW-002 |
| B-AN-02 | MW-003, MW-004 (+ MD-13 infra)                             | 2026-12-29 (implementation; merge and deployment)                         | **Done:** merged, deployed, validated                 | PR #3 (`b653582`, `e3c0597`), merge `992e0a1`                       | Production deployment `8925077350` | Production: smoke + accessibility suite 48/48 (EN, ZH; desktop, mobile)                                        |
| B-AN-03 | MW-009, MW-010, MW-011, MW-040                             | 2026-12-29 (implementation; merge and deployment)                         | **Done:** merged, deployed, validated                 | PR #5 (`cf8fd7a`, `bd46723`, `1205c79`, `54af4ba`), merge `5e575cd` | Production deployment `8925554470` | Production suite 48/48, including the Library order in EN and ZH                                               |
| B-TK-01 | MW-020 (part 1), MW-021, MW-022 (+ part of MW-023, MW-026) | 2026-12-29 (implementation; merge)                                        | **Merged, not published** (Done after R1 per §14.1)   | tarot-kit PR #1 (`2731e1d`, `c70629b`), merge `d9265e3`             | Ships in R1                        | —                                                                                                              |
| B-TK-02 | MW-024, MW-025                                             | 2026-12-29 (implementation; merge)                                        | **Done:** merged                                      | tarot-kit PR #3 (`31e77e6`, `fb51621`), merge `3d60dd1`             | — (no publication)                 | CI artefact checks on Node 22 and 24                                                                           |
| B-TK-03 | MW-027                                                     | —                                                                         | Not started                                           |                                                                     | —                                  |                                                                                                                |
| R1      | 0.3.1 / 0.2.2                                              | 2026-12-29 (preparation, commit, push, PR; **not merge, publish or tag**) | **Release candidate in review:** tarot-kit PR #4      | `5ed27f9`, `3474086`, `0450c70`; branch `release/r1-0.3.1-0.2.2`    | Not published                      | §14.7                                                                                                          |
| B-X-01  | MW-029                                                     | —                                                                         | Not started                                           |                                                                     | —                                  |                                                                                                                |
| B-AN-04 | MW-005…MW-008                                              | 2026-12-29 (commit, push, PR; **not merge**)                              | In review: PR #7                                      | PR #7 (`b5992c3`, `ebe3658`); branch `feat/daily-draw-reliability`  | —                                  | 83 unit tests, 82/82 E2E; two-tab stress test 120/120 with and 120/120 without Web Locks (Chromium)            |
| B-AN-05 | MW-064                                                     | —                                                                         | Not started (MD-13 infrastructure delivered in PR #3) |                                                                     | —                                  |                                                                                                                |
| B-AN-06 | MW-050                                                     | —                                                                         | Not started                                           |                                                                     | —                                  |                                                                                                                |
| B-TK-04 | MW-020 (part 2), MW-030…MW-034, MW-028                     | —                                                                         | Not started                                           |                                                                     | —                                  |                                                                                                                |
| R2      | 0.4.0 / images 0.3.0                                       | —                                                                         | Not started                                           |                                                                     |                                    |                                                                                                                |
| B-AN-07 | MW-041, MW-042                                             | —                                                                         | Not started                                           |                                                                     | —                                  |                                                                                                                |
| B-TK-05 | MW-045                                                     | —                                                                         | Not started                                           |                                                                     | —                                  |                                                                                                                |
| B-AN-08 | MW-060                                                     | —                                                                         | Not started                                           |                                                                     | —                                  |                                                                                                                |
| R3      | 0.5.0                                                      | —                                                                         | Not started                                           |                                                                     |                                    |                                                                                                                |
| B-AN-09 | MW-061, MW-062, MW-063                                     | —                                                                         | Not started                                           |                                                                     | —                                  |                                                                                                                |
| B-AN-10 | MW-002, MW-070…MW-072, MW-075, MW-076                      | —                                                                         | Not started                                           |                                                                     | —                                  |                                                                                                                |
| B-AN-11 | MW-073, MW-074                                             | —                                                                         | Not started                                           |                                                                     | —                                  |                                                                                                                |

### 14.3 Decision log

Record approvals here as they are given (date, ID, decision, scope).

| Date       | ID           | Decision                                                                                                                                                                                                                                                                                      | Notes                                                                |
| ---------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 2026-12-28 | —            | Roadmap drafted. No implementation approved                                                                                                                                                                                                                                                   | Interim decisions D-01…D-10 as in §11.1                              |
| 2026-12-28 | B-AN-01      | Approved: next/eslint-config-next 16.5.x, scoped overrides, minimal source changes, commit and push (no deployment)                                                                                                                                                                           | Target verified: 16.5.3                                              |
| 2026-12-29 | B-AN-01      | Implementation accepted subject to diff review; PR and merge approved; no deployment                                                                                                                                                                                                          | Merge held: a merge to `main` auto-deploys public production (MD-14) |
| 2026-12-29 | MD-01, MD-02 | Proposed direction given (matches the recommendations)                                                                                                                                                                                                                                        | Formal approval with B-TK-01                                         |
| 2026-12-29 | MD-05, MD-08 | Proposed direction given and recorded                                                                                                                                                                                                                                                         | Confirm with B-AN-04                                                 |
| 2026-12-29 | Workflow     | Approved batches are committed and pushed; the roadmap is updated as work progresses; no npm publication or deployment without explicit approval; licensing scope stays deferred                                                                                                              | Applies from now on                                                  |
| 2026-12-29 | B-AN-01      | Merge approved, including the resulting production deployment; verify the deployment and smoke-test production                                                                                                                                                                                | Merged `f2bf82b`; deployed; validated; Done                          |
| 2026-12-29 | MD-14        | Approved (a), with the workflow in §9.4                                                                                                                                                                                                                                                       | Restated in each repository's `CLAUDE.md` (docs PRs)                 |
| 2026-12-29 | Docs         | Documentation baselines approved for push and PR (not merge), after a review for sensitive, private, third-party and provenance content                                                                                                                                                       | §14.4                                                                |
| 2026-12-29 | B-AN-02      | Approved: MW-003, MW-004; commit, push, PR. Merge and deployment not approved                                                                                                                                                                                                                 | PR #3                                                                |
| 2026-12-29 | MD-13        | Approved: necessary Playwright and axe dev dependencies, reproducible commands, local and CI runs, documentation                                                                                                                                                                              | In PR #3                                                             |
| 2026-12-29 | B-TK-01      | Approved: MW-020 part 1 (MD-01 (c)), MW-021, MW-022 (MD-02 (a)), tests and docs; commit, push, PR. No publication                                                                                                                                                                             | tarot-kit PR #1                                                      |
| 2026-12-29 | B-AN-01      | Accepted as complete. Not to be reopened; the 22 dev-only advisories stay under MW-002                                                                                                                                                                                                        | —                                                                    |
| 2026-12-29 | Merges       | Approved after pre-merge validation: arcana-nyx PR #3 and PR #4 (each production deployment authorised for these PRs only), tarot-kit PR #1 and PR #2. No npm publication                                                                                                                     | §14.2                                                                |
| 2026-12-29 | Docs         | Excluded reports stay local; links to them resolved without publishing them. This roadmap is the single maintained tracker                                                                                                                                                                    | §14.4                                                                |
| 2026-12-29 | B-TK-02      | Approved: MW-024, MW-025, preparing R1 validation. Manual changelog; no Changesets; no tags, release operations or publication; commit, push, PR (not merge)                                                                                                                                  | —                                                                    |
| 2026-12-29 | B-AN-03      | Approved: MW-009, MW-010, MW-011, MW-040; commit, push, PR (not merge or deployment)                                                                                                                                                                                                          | —                                                                    |
| 2026-12-29 | MD-05, MD-08 | Approved (device-local calendar day; versioned id-based records with Web Locks). B-AN-04 implementation not yet authorised; scope to be prepared                                                                                                                                              | §11.2, §7.4, §7.5                                                    |
| 2026-12-29 | Merges done  | tarot-kit PR #1 → `d9265e3`, PR #2 → `9c855c8`; arcana-nyx PR #3 → `992e0a1` (deployment `8925077350`), PR #4 → `f3e7eba` (deployment `8925120017`). Each validated before merge; production smoke + accessibility 48/48 after each arcana deployment                                         | No npm publication                                                   |
| 2026-12-29 | Approvals    | B-AN-01, B-AN-02, MD-13 and the documentation baselines accepted as complete. Merges approved: arcana-nyx #5 and #6, tarot-kit #3 (production deployments authorised). MD-15 approved (option a). R1 preparation approved (no merge, publication or tags). B-AN-04 approved, including MW-008 | —                                                                    |
| 2026-12-29 | Merges done  | tarot-kit PR #3 → `3d60dd1`; arcana-nyx PR #5 → `5e575cd` (deployment `8925554470`), PR #6 → `26824bb` (deployment `8925611224`). Each was current with `main` and green before merge. Production smoke and accessibility suite: 48/48 after each deployment                                  | No npm publication                                                   |

### 14.4 Documentation baseline

| Date       | Repository | Committed                                                                                                                                                                                        | Held back (not committed) and why                                                                                                                                                                                           |
| ---------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-29 | tarot-kit  | `docs/audit/INTEGRATION_REVIEW.md`, `docs/audit/DEVELOPMENT_ROADMAP.md`, `CLAUDE.md`. **Merged** (PR #2, `9c855c8`). Links to the local-only report resolved; status notes point to this roadmap | **`AUDIT_REPORT.md`**: contains content-provenance analysis (TK-012), which stays unpublished while licensing is deferred. Kept local, unmodified, untracked                                                                |
| 2026-12-29 | arcana-nyx | This roadmap; audit reports 00–06, 08, 11, 13, 14; `evidence/`; `CLAUDE.md`. **Merged** (PR #4, `f3e7eba`; docs-only production deployment `8925120017`, production suite 48/48)                 | **07, 09, 10, 12, 15**: they contain or cross-reference content-provenance analysis, which stays unpublished while licensing is deferred (§12.1). Kept local, unmodified, untracked. The roadmap names them without linking |

### 14.5 Closed findings

| Finding IDs                                                              | Closed by (MW) | Release / commit                   | Date       |
| ------------------------------------------------------------------------ | -------------- | ---------------------------------- | ---------- |
| AN:SEC-01, AN:ARC-05, R0.1                                               | MW-001         | `f2bf82b` (deployed to production) | 2026-12-29 |
| AN:UX-01, UX-02, UX-03, UX-06, UX-07, UX-11, UX-15, UX-16, UX-17, REQ-19 | MW-003, MW-004 | `992e0a1` (deployed to production) | 2026-12-29 |

### 14.6 Maintenance rules

- New findings get the next MW number and a row in §6.2. Audit reports are not edited.
- When an item's scope changes, edit its §6.3 entry and note the date in §14.3.
- Decisions move from §11.2/§11.3 to §11.1 once you make them.
- Keep detail in PRs and changelogs, not here.

### 14.7 R1 release candidate (2026-12-29)

- **Versions:** `@cometpisces/tarot-kit` **0.3.1** and `@cometpisces/tarot-kit-images` **0.2.2**. The release candidate is tarot-kit PR #4: open, not merged, not published, no tags.
- **Commits:**
  - `5ed27f9`: version bumps and changelog headings (dated 2026-12-29; correct the date if publication is later);
  - `3474086`: root `pnpm release:check` treated the monorepo's own name as the target;
  - `0450c70`: the publish lifecycle's `npm_config_*` options (for example `dry_run`) reached the check's own consumer install.

  Neither fix changes package contents.

- **Contents:** B-TK-01 only (MW-020 part 1, MW-021, MW-022). MW-026 remainder and MW-027 are not included.
- **Validation on `0450c70`:**
  - `pnpm check` passes;
  - `release:check` 70/70 on Node 22.24 and 24.13, and 68/68 per package as `pnpm publish` runs it;
  - `pnpm publish --dry-run` passes the full `prepublishOnly` for both packages;
  - tarball sha256: kit `cb59c573…6fb012` (30 files), images `68364006…bc1f7a` (83 files).
- **Consumer check:** Arcana Nyx `main` (`26824bb`) with the tarballs installed through `pnpm.overrides`, keeping the app's own ranges. `pnpm check` passes, including all contract tests and the version-range tests; `next build` passes; E2E 48/48.
  - Installing with `pnpm add <tarball>` instead writes `file:` specifiers, which fail the range tests by design. Those failures are not contract failures.
  - **Registry requirement:** after publication, the Arcana Nyx adoption PR must install both versions from npm with a frozen lockfile and pass the contract tests, `pnpm check` and the E2E suite.
- **Historical tags (proposed, not created):** `tarot-kit@0.3.0` and `tarot-kit-images@0.2.1` → `ed54fcc`.
  - Evidence: `ed54fcc` is the only commit in tarot-kit's history before the publication (2026-12-23 11:58 and 11:59 UTC). Packing it reproduces both published tarballs file for file.
  - Caveat: npm records `gitHead 7d941de` for images 0.2.1 and none for kit 0.3.0. That commit exists in neither repository; it predates the move to the separate repository.
  - Recommendation: create the tags only as annotated tags whose message records this reconstruction. Otherwise, omit them.
