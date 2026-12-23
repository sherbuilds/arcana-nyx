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
