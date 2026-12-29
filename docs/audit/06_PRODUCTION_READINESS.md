# 06: Production Readiness

**Overall: Not ready (2/5).** The app is static and backend-free, so the path to
a safe public release is short. It is gated by one dependency upgrade, one
content-licensing decision and basic hosting hygiene.

## Readiness by area

| Area                       | Score        | Status                                                                                                                  | Evidence                                                                                         |
| -------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Production build           | 4            | Builds cleanly; all pages SSG; network-independent fonts                                                                | `pnpm build` passes                                                                              |
| Environment separation     | N/A → 1      | No env vars used; no staging or preview defined                                                                         | No `.env*`, no deploy configuration                                                              |
| Hosting configuration      | 0            | None                                                                                                                    | No `vercel.json`, Dockerfile or deploy workflow; not deployed                                    |
| Database hosting           | N/A          | No database                                                                                                             | Supabase is only planned (D-04)                                                                  |
| CI                         | 4            | Format, build, lint, typecheck and test on PR and `main`                                                                | `.github/workflows/ci.yml`                                                                       |
| CD / deploy workflow       | 0            | None                                                                                                                    | n/a                                                                                              |
| Error monitoring           | 0            | None                                                                                                                    | No Sentry or similar; no `error.tsx`                                                             |
| Logging / analytics        | 0            | None (privacy-friendly, but blind)                                                                                      | n/a                                                                                              |
| Backup / recovery          | N/A          | User data is local only; no export                                                                                      | FE-39                                                                                            |
| Rollback strategy          | 0            | Undefined                                                                                                               | A host with immutable deploys (Vercel or Netlify) gives one-click rollback                       |
| Dependency updates         | 1            | Manual; already behind with critical advisories                                                                         | SEC-01, OPS-02                                                                                   |
| Package release management | 2            | Manual `pnpm publish`; no tags or changelog                                                                             | PKG-01                                                                                           |
| Security                   | 2            | Vulnerable Next; no headers; small surface                                                                              | SEC-01, SEC-02                                                                                   |
| Configuration              | 3            | Simple and correct; experimental flag in use                                                                            | ARC-05                                                                                           |
| Operational cost           | 4 (estimate) | Static site plus image optimisation; likely free tier for personal traffic                                              | **Assumption:** under 1k monthly visitors; image optimisation counted per source image on Vercel |
| Legal / content            | Unverified   | Card text provenance undocumented; Rider-Waite image status jurisdiction-dependent (the package licence itself says so) | CNT-01, D-02                                                                                     |
| SEO / share metadata       | 2            | Title, description and hreflang alternates exist; no favicon, OG image, robots or sitemap                               | UX-08                                                                                            |
| Accessibility              | 3            | Several WCAG A/AA issues                                                                                                | UX-01, UX-02, UX-03                                                                              |

## Release blockers

| #   | Blocker                                                                                  | Finding       | Effort                |
| --- | ---------------------------------------------------------------------------------------- | ------------- | --------------------- |
| B1  | Upgrade `next` (≥16.5.3) and re-audit                                                    | SEC-01        | S                     |
| B2  | Decide and document the card-content licence and provenance; add attribution or a NOTICE | CNT-01 / D-02 | S–M (non-engineering) |
| B3  | Choose a host and deploy with preview and production environments                        | OPS-01 / D-08 | S–M                   |
| B4  | Security headers and `poweredByHeader: false`                                            | SEC-02        | S                     |
| B5  | Favicon, icons and basic OG metadata                                                     | UX-08         | S                     |
| B6  | Dialog accessible name and tab semantics; contrast fix                                   | UX-01, UX-02  | S                     |

Strongly recommended for release, but not blocking: error boundary plus error
monitoring (OPS-04), automated dependency updates (OPS-02), the E2E smoke test
(TST-01), and rewriting the tone of the predictive copy (UX-14).

## Recommended production checklist

**Security**

- [ ] `next` ≥16.5.3; `pnpm audit --prod` shows no critical or high issues, or exceptions are documented
- [ ] Renovate or Dependabot enabled (weekly; Next and React grouped)
- [ ] `headers()` in `next.config.ts`: CSP (nonce-based), `frame-ancestors 'none'`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`; HSTS from the host
- [ ] `poweredByHeader: false`
- [ ] `images.remotePatterns` left empty (currently correct)

**Content and legal**

- [ ] Source and licence of the card text recorded in `tarot-kit` (README plus NOTICE); package licence matches
- [ ] Image attribution and jurisdiction note shown in an About or Credits view
- [ ] Short privacy note: "Your readings stay on this device"

**Hosting and operations**

- [ ] Host selected (D-08); project linked; preview deploys on PRs; production from `main`
- [ ] Node version pinned (`engines` and `.nvmrc`) to match CI (22)
- [ ] `app/error.tsx` and `app/global-error.tsx`
- [ ] Error monitoring (for example Sentry free tier) with source maps; PII scrubbing on
- [ ] Optional privacy-friendly analytics (cookieless) if product decisions need data
- [ ] Rollback procedure documented (redeploy the previous immutable deployment)
- [ ] Custom domain plus HTTPS

**Quality gates**

- [ ] `pnpm check` green
- [ ] Playwright smoke test (draw journey, language redirect) green against the preview URL
- [ ] axe: no serious violations on the three pages
- [ ] Lighthouse mobile: Performance ≥85, Accessibility ≥95 (targets, not yet measured)

**Product polish**

- [ ] Favicon, apple-touch-icon, `manifest.webmanifest`, OG image per language
- [ ] `robots.txt` and `sitemap.xml` (six URLs)
- [ ] Safe-area padding for the bottom nav

**Packages**

- [ ] `tarot-kit` release tags plus changelog; app pinned to a known version
- [ ] CI guard: no `link:`/`file:` dependencies in `apps/web/package.json`
