# Memory: Adding a product touches more than the catalog

**Date:** 2026-11-27  
**Type:** Pattern  
**Scope:** Catalog (`lib/site-data.ts`), cover art, site metadata, docs, tests, search fixtures  
**Resolution:** resolved (Hive addition, [feature spec](../features/hive-product-entry.md))  

## Summary

A new `products` entry gives the card, the detail page, the sitemap entry and the JSON-LD for free. The rest is hand-written and has rules that only the tests state. This is the list the Hive addition walked, the counterpart of the [retirement checklist](2026-10-31-product-retirement-checklist.md).

## Context

Hive (website `hivefleet.dev`) was added on 2026-11-27. Three things cost a rerun each and are not written anywhere else: a comment inside the entry, a stale `out/` folder, and where a card cropped its cover (true of the card design at the time; today's cards draw no cover).

## Details

Files to touch, in this order:

- `docs/features/<slug>-product-entry.md` first (AGENTS.md: no product code before the feature is documented), with the rollback.
- `lib/site-data.ts`: the entry. Put it after the last featured entry of its category.
- `task` in that entry: the line printed on the card, which search reads too (a test asks every product for one). The card's icon and color go in `components/product-tasks.ts`.
- `public/covers/<slug>.svg`: 800×400, and `public/covers/<slug>.png` drawn from it (see below).
- `app/layout.tsx`: the description that names every product, `keywords` (a test asks for every product name), and the Open Graph and Twitter descriptions.
- `README.md` products table (a test compares it with the catalog) and `docs/context/product.md`.
- Tests: the entry, its search words, its exported page.

Rules the tests hold a new entry to:

- **`slug:` is the first line of the entry.** `tests/routes.test.mjs` splits the catalog on `{` followed by `slug:`. A comment between them fails "every product must be parsed". Put the comment above the `{`.
- **Slug tokens come from the name**, `metaDescription` is 50 to 160 characters and differs from `longDescription`, `lastUpdated` is not before `statusSince`, `url` is https without a trailing slash and unique.
- **"true" and "queue" must find nothing** in the product search (`tests/product-search.test.mjs`), so neither word may appear in a name, title, description, tag, long description or highlight. The search matches substrings.
- **A product that is not a web app sets `operatingSystem`**, or its JSON-LD says "Web".
- **In development** needs `trackingDoc` and `roadmapNote`; **Live** needs neither.

Things that are not tests:

- **Rebuild before reading `test:unit` failures.** With an `out/` folder from before the entry, twelve export tests fail (no page for the new slug). `npm test` builds first; `npm run test:unit` does not.
- **The cover is not on the homepage card, but it is large on the product page.** `components/product/product-cover-showcase.tsx` shows it there at full width: 2:1 from the `sm` breakpoint, 16:9 on phones. The phone shape crops about 44px from each side of the 800×400 art, so keep the mark and captions inside that. The cover is also the faint background of the product page header, and its PNG is what a shared product link shows. After adding or changing a cover, redraw the PNG with `tools/render-share-images.mjs`; `tests/share-images.test.mjs` fails otherwise ([spec](../features/page-share-previews.md)).
- **`featured` does not change the card.** The grid draws every card the same way and `components/home/products-section.tsx` puts live products first.
- **A four-letter slug widens the 404 "did you mean".** `/hire`, `/hide`, `/hike` and `/have` now offer Hive: one edit, same first and last letter.
- **A product with no audience or category of its own needs both** (Amistio, 2026-12-14, [spec](../features/amistio-product-entry.md)). A new `ProductCategory` is a new tab of the product grid. A new audience needs a Burst photograph at `public/people/card-<key>.webp` (800×1000, under 100 kB), the row in the photograph table, and the card count in `tests/audiences.test.mjs`. With five cards the grid is one row from 1280px and two per row below, with the fifth across the row.
- **A product that was retired and then comes back:** take its name out of the stale-word lists (`tests/hero-copy.test.mjs`, and the banned regexes in `tests/audiences.test.mjs` and `tests/hero-stories.test.mjs`), but keep the retired thing's description ("agent builder") in them.
- **The search fixtures count over the catalog**, so their raw scores rise with a new product while each fixture's scale stays what it was (for example `behaviour-search-typo-tolerant`: 51 of 52 cases became 56 of 58, on a scale of 52, which reads as a perfect score with two misses). Run the scorers before and after, and file the rescale for the RSI lead when a raw score passes its scale (`TASK-159` for Hive). A **rename** can also drop a score: a fixture whose guard names the old product name falls to 0 ([after the Forge rename](2026-12-23-evolve-fixtures-after-product-rename.md)).

## Related Patterns

- [Retiring a product touches more than the catalog](2026-10-31-product-retirement-checklist.md)
- [Public product copy describes outcomes, not method](2026-09-11-public-copy-describes-outcomes-not-method.md)
- [Naming follows existing artefacts](2026-09-10-naming-follows-existing-artefacts.md): Hive is named Hive; `hivefleet.dev` is its domain only.

## Impact

- Anyone adding a product should walk this list before `npm run check`.
