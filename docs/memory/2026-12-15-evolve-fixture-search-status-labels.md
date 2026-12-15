# Memory: Evolve fixture `behaviour-search-status-labels`

**Date:** 2026-12-15  
**Type:** Convention  
**Scope:** Home-page product search (`lib/product-search.ts`, `components/product-grid.tsx`), self-improvement loop fixtures  
**Resolution:** open. `5817158` scores 92 (61 of 66 queries).

## Summary

At `5817158` all 22 behaviour fixtures scored full marks (sitting 56 ran every behaviour scorer from
sqlite `evolution_fixtures`). The raw scores of the scaled `-v2` fixtures and `joined-names` are
counts on their own scales, and they also score 1.0. So the loop had no headroom left on what a
visitor does. This fixture measures one more thing a visitor does that goes wrong today.

Every product card shows a status badge, "Live" or "In development". A visitor who wants a product
they can use today types "live". The search does find all ten Live products. But Eszett, which is
In development, comes fourth, above six Live products, because its description says it "lives on
your phone". Ranking counts name hits, then tag hits, and it never counts the status or the category,
so the badge word weighs no more than any word of the copy. "live education", "education live",
"live ai", "ai live", "live training", "training live", "live language" and "language live" go
wrong the same way.

Score: the percentage of pool queries for which `filterProductsByQuery(products, query)` lists every
product of that status that carries the label words, with those products first. The pool is each
status in `lib/site-data.ts`, folded, alone and paired both ways with each category, tag and tag word
that a product of that status carries: 66 queries at `5817158`.

## Details

- Guards that score 0: fewer than 2 statuses or 30 queries; "zzqxnosuch" finds anything; "azure"
  finds every product or fewer than 2; any pool query finds every product; the source does not load.
- Headroom proved in this clone: a throwaway sketch scored 100. In `filterProductsByQuery`, it counted
  `product.category` and `product.status` with the tags in `tagHits`. The other 21 behaviour scorers
  gave the same raw numbers as before. The sketch was reverted. The honest move is that ranking change,
  covered in `tests/product-search.test.mjs`. Editing copy or statuses to raise the count is not.
- To score by hand: `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures
  where name='behaviour-search-status-labels'"`. Then run that command from the tree root. It needs
  node >= 22.18 (`/usr/local/bin/node`), and the scorer falls back to it on its own.

## Related Patterns

- `2026-12-13-evolve-fixture-search-spelled-acronyms.md`
- `2026-12-05-evolve-fixture-related-same-category.md`
