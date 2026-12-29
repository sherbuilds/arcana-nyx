# Working on arcana-nyx

The plan, work items (MW-xxx), decisions (MD-xx) and progress log live in
`docs/MASTER_ROADMAP.md`, the single maintained roadmap for this repository
and tarot-kit. Record batch results, commits, PRs, releases and deployments in
its §14. Reports in `docs/audit/` are point-in-time records: leave their
findings unchanged.

## Commands

```bash
pnpm install
pnpm check      # format, build, lint, typecheck, unit tests (what CI runs)
pnpm build && pnpm test:e2e   # Playwright + axe; see README for browser setup
```

## Workflow (MD-14, approved 2026-12-29)

- Work in approved batches on feature branches. Validate before committing.
  Never mix app and package changes in one commit.
- Approved feature branches may be pushed. The login-protected Vercel preview
  that a push builds is accepted.
- Open a pull request after validation. **Merging into `main` needs explicit
  approval.** Never push directly to `main` unless specifically authorised.
- A merge into `main` deploys public production (`arcana-nyx.vercel.app`)
  automatically; approval to merge covers that deployment. After a merge,
  confirm the Production deployment for the merge commit succeeded and run the
  smoke suite against production (`E2E_BASE_URL`, see README).
- **Changes to the Vercel deployment configuration and npm publication each
  need separate explicit approval.**

## Constraints

- Licensing and provenance are deferred: do not change licence files or
  licensing notices.
- Keep the existing card content. Only approved, targeted data corrections.
- Keep interactive card selection. No radial fan.
