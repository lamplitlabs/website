# Memory: Evolve fixture `behaviour-related-same-category`

**Date:** 2026-12-05  
**Type:** Convention  
**Scope:** Product pages (`app/products/[slug]/page.tsx`, `components/product/product-related.tsx`), self-improvement loop fixtures  
**Resolution:** open. `ae7e112` scores 0 (0 of 9).

## Summary

Before this, the loop's 18 behaviour fixtures all measured search, and 17 of them were at full marks.
This one measures a different thing a visitor does. They read a product page, want something like it, and
scroll to "Explore our other products". Today the page lists every other product in catalogue order, so
all ten pages open that list with Lamplit Light (category AI). A visitor on Eszett (Education) reads past
Light first. A visitor on Azure Compliance Matrix finds Azure Draw.io Assets last of nine.

Score: the percent of product pages with siblings in their `category` whose list opens with those
siblings, before any product of another category. Nine pages count, because Light is alone in AI.

## Details

- The scorer reads `relatedProducts(products, slug)` from any `lib/*.ts` that exports it, but only when
  the product page calls `relatedProducts(`. Otherwise it reproduces the page's current rule.
- Guard, which scores 0: every list must hold exactly every other product once. This is the same set
  that `tests/routes.test.mjs` checks on the export ("Explore our other products" fallback).
- Proved in a scratch tree: a `lib/related-products.ts` with siblings first, wired into the page, scores
  100. The same file with the sibling list dropped scores 0.
- `hive evolve fixture add` refused a request that held a 40-character token (the first name tried,
  `behaviour-related-products-same-category`, and a long path) with "requests and scorers must be
  bounded, secret-free text". Keep every word in the request under about 35 characters.
- To score by hand: `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures
  where name='behaviour-related-same-category'"`, then run that command from the tree root.

## Related Patterns

- `2026-12-03-evolve-fixture-search-word-family.md`
