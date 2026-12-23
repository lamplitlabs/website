# Feature: Forge, the New Name of Lamplit Light

**ID:** FEAT-008
**Date:** 2026-12-23
**Status:** Proposed (branch for review)
**Owner:** Lamplit Labs
**Tier:** 1 - catalogue copy, page copy, metadata, one static cover, tests
**Request:** owner, TASK-338 (hub session `chat-20261223T053023-788425`): the homepage still
names the small-model product Lamplit Light; the product is now **Forge** ("Forge by Lamplit Labs").

## Who It Serves

Visitors who meet the AI product on lamplitlabs.com and then on its own site: both now use one
name, Forge, so nobody wonders whether "Lamplit Light" and "Forge" are two products.

## Naming

- Product name: **Forge**; long form **Forge by Lamplit Labs** (labels, metadata, schema name).
- What it is, in one line: custom small AI models you can self-host. No hosted accounts, sign-up
  or billing are claimed anywhere.
- Destination: <https://ai.lamplitlabs.com/> (the `url` of the catalogue entry, unchanged). While
  the product is "In development" the site keeps linking to `/products/light`, as before.
- Icon: the lucide `Anvil` where the homepage journey shows an icon for the AI lab.

## Kept On Purpose

- The catalogue slug stays `light`, so `/products/light`, `public/covers/light.svg`, the
  `light_try` tracking target and every published link keep working.
  `tests/site-data.test.mjs` lists that slug as a renamed one.
- Model IDs and names (`light-<purpose>-<version>`, `licht-german-tutor-*`, "Light German Tutor
  v17" labels in `lib/ai-models.ts`) are published artefacts and are not renamed.
- Other products and their copy are unchanged.
- The accepted ADR `docs/decisions/2026-09-10-lamplit-light-name-and-homepage-ai-section.md`
  and older feature and memory notes keep the old name as history; the owner decides whether an
  ADR records the rename.

## Scope

`lib/site-data.ts` (name, long description, meta title and description, schema name),
`app/layout.tsx` (site description, keywords, Open Graph, Twitter, JSON-LD descriptions),
`app/ai/page.tsx`, the homepage sections (hero pill and copy, AI section label and CTA, journey,
about, contact), `public/manifest.json`, `public/covers/light.svg` (title and wordmark), README,
`docs/context/product.md`, `docs/architecture/overview.md` and the tests that named the product.

## Verification

- `grep -rn "Lamplit Light" app lib components tests` prints nothing.
- `npm run check` passes.
- Before/after screenshots of the homepage at 1440x900 and 390x844 in the job's report.
