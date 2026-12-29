# 11: SEC-01 Advisory Analysis (addendum)

**Date:** 2026-12-28. **Installed:** `next@16.2.4`.

**Sources.** `pnpm audit --prod --json` produced the advisory list. Each of the
53 unique GHSA IDs was then fetched from the **GitHub Advisory Database**
(`gh api /advisories/{ghsa_id}`), which is the authoritative record that the
npm audit endpoint reflects. Affected and patched ranges below come from those
records. Target dependency versions come from `npm view next@16.5.3`.

**Features Arcana Nyx uses**, checked by grepping `apps/web/src` and `next.config.ts`:

| Feature                                            | Used?                                                  |
| -------------------------------------------------- | ------------------------------------------------------ |
| App Router                                         | Yes                                                    |
| Pages Router                                       | No                                                     |
| Proxy/middleware (`src/proxy.ts`)                  | Yes, for **language redirect only, not authorisation** |
| Image Optimization API (`next/image`, local PNGs)  | Yes                                                    |
| `images.remotePatterns` / `localPatterns`          | Not configured                                         |
| `dangerouslyAllowSVG`                              | Not set (default false)                                |
| Server Functions / Server Actions (`"use server"`) | None                                                   |
| `"use cache"` / Cache Components                   | None                                                   |
| `next/og` `ImageResponse`                          | None                                                   |
| `config.i18n` (Pages i18n)                         | None (custom `[lang]` segment)                         |
| Build tool                                         | Turbopack                                              |
| SSG pages                                          | Yes (6)                                                |
| Host                                               | Not yet deployed; Vercel approved in principle (D-08)  |

## Summary

|                                                                                                                                                     | Count                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Unique advisories (production tree)                                                                                                                 | 53 (npm audit reported 54 rows: one GHSA listed twice)                                               |
| In `next` itself                                                                                                                                    | 38                                                                                                   |
| In bundled/transitive packages (`sharp`, `postcss`, `nanoid`, `browserslist`, `source-map-js`, `semver`, `baseline-browser-mapping`, `@babel/core`) | 15                                                                                                   |
| Highest "first patched" version needed for `next` 16.x                                                                                              | **16.4.5** (GHSA-7qx7-33qx-rqx2, -f3mh-rxg3-f5g2, -pc58-hwjq-p385, -rhh4-g77r-r9qj, -vc7v-qv4w-wrv8) |
| Current `latest` dist-tag                                                                                                                           | 16.5.3. No advisory in the database lists 16.5.x as affected on 2026-12-28                           |
| `next@16.5.3` pins                                                                                                                                  | `postcss 8.5.23` (≥ all postcss fixes), `sharp ^0.35.6` (≥ all sharp fixes)                          |

**Recommended upgrade target:** `next@16.5.3` and `eslint-config-next@16.5.3`. The
minimum that clears every listed `next` advisory is **16.4.5**. 16.5.3 also brings
patched `postcss` and `sharp`.

**Not resolved by the Next upgrade alone (verify after upgrade):** `@babel/core`
7.29.0, `browserslist` 4.28.2, `semver` 6.3.1/7.8.1, `source-map-js` 1.2.1, and
`nanoid` 3.3.12. These come through build tooling (ESLint and Babel chains),
not the runtime server. They are build-time only and process trusted repository
input. Check with `pnpm why` and `pnpm audit` after upgrading. If they remain,
update the parent tools or add scoped `pnpm.overrides`.

## Applicability to Arcana Nyx

Legend:

- **Applicable**: the precondition is met in this app.
- **Conditional**: depends on hosting or future features.
- **Not applicable**: the precondition is not met.
- **Build-time**: affects tooling only.

### Critical

| GHSA                | Title (abridged)                                                     | Affected → patched (16.x)           | Applicability                                             | Reasoning                                                                                                                                                                                 |
| ------------------- | -------------------------------------------------------------------- | ----------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GHSA-2464-fhr4-w9xw | RCE in Image Optimization when SVG files are used (upstream library) | ≤16.4.0 → 16.4.1 (or sharp ≥0.35.5) | **Conditional, applicable if self-hosted on glibc Linux** | The app uses the optimiser. Installed `sharp` is 0.34.5. On Vercel, image optimisation is a platform service rather than `sharp` in your server. Assumption, not verified on a deployment |
| GHSA-2xp9-vwfh-vxw4 | RCE in Image Optimization when AVIF files are optimised (libheif)    | <16.3.3 → 16.3.3                    | **Conditional**                                           | Only local PNGs; no remote patterns; no AVIF sources. Low likelihood, but the optimiser endpoint is public                                                                                |
| GHSA-673q-mjm6-r5xr | RCE in `use cache` returning typed arrays                            | ≤16.4.0 → 16.4.1                    | **Not applicable**                                        | No `use cache`. The advisory still says to upgrade                                                                                                                                        |
| GHSA-p293-qw3h-jr36 | RCE on Windows-hosted servers                                        | <16.3.3 → 16.3.3                    | **Not applicable**                                        | Not hosted on Windows (Vercel is Linux)                                                                                                                                                   |
| GHSA-vcvr-r3jv-pc5j | RCE in `next/og` ImageResponse                                       | 16.2.0–<16.3.6 → 16.3.6             | **Not applicable today**                                  | `next/og` is not used. It becomes applicable if dynamic OG images are added (UX-08)                                                                                                       |

### High

| GHSA                                                          | Title (abridged)                                         | Patched                        | Applicability                      | Reasoning                                                                                                                                                |
| ------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------ | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GHSA-267c-6grr-h53f, -26hh-7cqf-hhc6                          | Proxy bypass via segment-prefetch routes                 | 16.2.5 / 16.2.6                | Applicable, **no security impact** | The proxy does not protect anything. A bypass only skips the language redirect                                                                           |
| GHSA-492v-c6pp-mqqv                                           | Proxy bypass via dynamic route parameter injection       | 16.2.5                         | Applicable, low impact             | Same reasoning. `[lang]` is validated again in the layout and pages (`notFound()`), so injected values can't render content                              |
| GHSA-6gpp-xcg3-4w24                                           | Proxy bypass, Turbopack + single `config.i18n` locale    | 16.2.11                        | Not applicable                     | No `config.i18n`                                                                                                                                         |
| GHSA-36qx-fr4f-26g5                                           | Proxy bypass, Pages Router i18n                          | 16.2.5                         | Not applicable                     | No Pages Router                                                                                                                                          |
| GHSA-8h8q-6873-q5fj                                           | DoS via Server Components / Server Function endpoints    | 16.2.5                         | **Conditional**                    | The App Router is present. The app defines no Server Functions, but the advisory concerns endpoint deserialisation in the framework. Treat as applicable |
| GHSA-mg66-mrh9-m8jx                                           | DoS, Cache Components                                    | 16.2.5                         | Not applicable                     |                                                                                                                                                          |
| GHSA-c4j6-fc7j-m34r                                           | SSRF, WebSocket upgrades                                 | 16.2.5                         | Not applicable (assumed)           | No WebSocket use. Upgrade handling is framework-level, so verify                                                                                         |
| GHSA-89xv-2m56-2m9x                                           | SSRF in Server Actions on custom servers                 | 16.2.11                        | Not applicable                     | No custom server and no actions                                                                                                                          |
| GHSA-p9j2-gv94-2wf4                                           | SSRF in rewrites                                         | 16.2.11                        | Not applicable                     | No rewrites                                                                                                                                              |
| GHSA-m99w-x7hq-7vfj, GHSA-p3m5-59mp-jv5r                      | DoS via Server Actions                                   | 16.2.11 / 16.4.1               | Not applicable (no actions)        | Framework endpoint. Upgrade anyway                                                                                                                       |
| GHSA-cjq9-62q9-8jv4                                           | SSRF in Image Optimization with allow-listed remote URLs | 16.3.8                         | **Not applicable**                 | No `remotePatterns`. Verified: a remote URL returns 400                                                                                                  |
| GHSA-f88m-g3jw-g9cj, GHSA-rgj7-g3m4-5g8c, GHSA-wq5f-xc86-pv6w | `sharp` libvips/libheif/librsvg vulnerabilities          | sharp 0.35.0 / 0.35.4 / 0.35.5 | **Conditional** (self-hosted)      | Same as the optimiser rows above                                                                                                                         |
| GHSA-6g55-p6wh-862q, GHSA-r28c-9q8g-f849                      | PostCSS file read via `sourceMappingURL`                 | postcss 8.5.12 / 8.5.18        | Build-time                         | Processes only repository CSS. `next` pins postcss 8.4.31                                                                                                |
| GHSA-28wg-ghj8-5hjv, GHSA-2v37-7h3g-55p8                      | `nanoid` infinite loop                                   | 3.3.16 / 3.3.18                | Build-time                         |                                                                                                                                                          |
| GHSA-73wf-gq98-2v4g, GHSA-c83g-rgw3-j3cx                      | `browserslist` crash or memory growth                    | 4.28.7                         | Build-time                         |                                                                                                                                                          |
| GHSA-68fv-2mgg-jv7q                                           | `source-map-js` DoS                                      | 1.2.2                          | Build-time                         |                                                                                                                                                          |

### Medium and low (abridged)

| GHSA                                                                                                                                       | Topic                                                                                                                              | Patched        | Applicability                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| GHSA-7qx7-33qx-rqx2                                                                                                                        | Optimiser processes an attacker SVG despite `dangerouslyAllowSVG: false` (self-hosted)                                             | 16.4.5         | Conditional (self-hosted)                                                                                                          |
| GHSA-h64f-5h5j-jqjh                                                                                                                        | Optimiser OOM on large local assets (self-hosted)                                                                                  | 16.2.5         | Conditional. Local assets are at most 330 KB, so impact is low                                                                     |
| GHSA-q8wf-6r8g-63ch                                                                                                                        | Optimiser DoS with remote SVGs                                                                                                     | 16.2.11        | Not applicable (no remote patterns)                                                                                                |
| GHSA-4jqv-mc3x-m676                                                                                                                        | SSG/ISR cache poisoning, Pages Router, self-hosted                                                                                 | 16.3.8         | Not applicable                                                                                                                     |
| GHSA-mcj8-r9mp-w47p                                                                                                                        | SSG/ISR cache poisoning with a root-level catch-all                                                                                | 16.3.8         | Not applicable (no catch-all)                                                                                                      |
| GHSA-wfc6-r584-vfw7, GHSA-vfv6-92ff-j949                                                                                                   | RSC response cache poisoning in shared caches                                                                                      | 16.2.5         | **Conditional**: applies with a CDN that does not partition by RSC headers                                                         |
| GHSA-3g8h-86w9-wvmq                                                                                                                        | Proxy redirects cache-poisoned via `x-nextjs-data`                                                                                 | 16.2.5         | **Applicable**: the proxy issues redirects. Impact: a poisoned cache could serve a non-redirecting response for `/` (availability) |
| GHSA-ffhc-5mcf-pf4q                                                                                                                        | XSS with CSP nonces                                                                                                                | 16.2.5         | Becomes applicable once a nonce CSP is added (SEC-02). Upgrade **before** adding the CSP                                           |
| GHSA-gx5p-jg67-6x7h                                                                                                                        | XSS in `beforeInteractive` scripts                                                                                                 | 16.2.5         | Not applicable                                                                                                                     |
| GHSA-f87g-xv8r-7p7x                                                                                                                        | Metadata image routes info disclosure                                                                                              | 16.3.8         | Not applicable today; possible with future `opengraph-image` routes                                                                |
| GHSA-4633-3j49-mh5q, -68g3-v927-f742, -4c39-4ccg-62r3, -955p-x3mx-jcvp, -f3mh-rxg3-f5g2, -pc58-hwjq-p385, -rhh4-g77r-r9qj, -vc7v-qv4w-wrv8 | Cache confusion, Server Action payloads, internal endpoint disclosure, Edge cookie exposure, response injection, `use cache` leaks | 16.2.11–16.4.5 | Not applicable or conditional (no actions, `use cache` or Edge routes; no fetched-response forwarding)                             |
| GHSA-39w2-rjm5-chcv                                                                                                                        | Development server MCP endpoint disclosure                                                                                         | 16.3.8         | Development only                                                                                                                   |
| GHSA-qx2v-qp2m-jg93, GHSA-fxqj-rqcc-2cmp, GHSA-rfgr-cjwv-66j6, GHSA-w5vr-8v7q-w6rv, GHSA-4x5r-pxfx-6jf8                                    | postcss, semver, baseline-browser-mapping, @babel/core                                                                             | various        | Build-time                                                                                                                         |

## Revised SEC-01 assessment

- **Confirmed:** the installed version falls in the affected range of 38 Next.js advisories, 5 of them rated critical.
- **Directly applicable today**, before deciding the host: proxy cache-poisoning and redirect issues (low impact), RSC and Server Component DoS (framework-level), and the image-optimiser family (if self-hosted).
- **Not applicable** with the current feature set: the Windows, `use cache`, `next/og`, Pages Router, Server Actions, rewrites and remote-image advisories.
- **Remaining risk after upgrading to 16.5.3:** (1) build-time transitive advisories until their parents update; (2) future advisories, so automated updates are needed (OPS-02); (3) the experimental `globalNotFound` flag must be re-tested on upgrade (ARC-05); (4) features planned later (OG images, CSP nonces, Server Actions for sync) would bring in advisory classes that are currently not applicable.
- **Severity stays Critical** for a public deployment, because the optimiser is public and both versions and hosting would otherwise be uncontrolled. For local-only use the practical risk is low.
- **Approval needed:** the upgrade is an implementation step and has **not** been carried out.
