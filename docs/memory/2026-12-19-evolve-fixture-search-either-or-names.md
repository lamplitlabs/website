# Memory: Evolve fixture `behaviour-search-either-or-names`

**Date:** 2026-12-19  
**Type:** Convention  
**Scope:** Home-page product search (`lib/product-search.ts`, `components/product-grid.tsx`), self-improvement loop fixtures  
**Resolution:** open. `728559a` scores 0.

## Summary

At `728559a` all 26 enabled behaviour fixtures printed their full raw score (sitting 60 ran every
behaviour scorer from sqlite `evolution_fixtures`). The joined-labels fix of sitting 59 had landed
(`52bb53f`, raw 100). The loop again had no headroom on what a visitor does, so this fixture
measures one more thing that goes wrong for visitors today.

A visitor names two products or two category tabs and joins them with "or", "vs" or "versus":
"hive or amistio", "education or azure", "hive vs eszett", the way people ask to see either one or
to compare two tools. Every query word must match one product (AND), and "or", "vs" and "versus"
are not request words. So no product holds every word, the grid says "No products match", and the
"did you mean" line offers one side only ("hive or" -> Hive). Typed alone, each side finds its own
products.

Score: the percentage of joined queries whose grid lists exactly the union of what each side finds
on its own (in any order). The pool is every product name and category from `lib/site-data.ts`
(lower-cased) that finds some but not all products: 15 terms at `728559a`. It keeps the ordered
pairs where neither side's products contain the other's and the union is not the whole catalogue:
182 pairs. Each pair is joined three ways (` or `, ` vs `, ` versus `), which makes 546 queries.

## Details

- Guards that score 0: fewer than 40 pairs; "zzqxnosuch", "zzqx or zzqy" or "azure or zzqxnosuch"
  finds anything (an unknown side must not be dropped); "azure security" or "azure and security"
  stops listing azure-compliance-matrix alone (two words without "or" still mean both); "compliance,azure"
  lists something other than "compliance azure"; "azure" finds fewer than 2 or every product;
  "education" finds fewer than 3; "hive" or "amistio" lists anything but its own product; a joined
  query lists every product; the source does not load. So treating every query as OR, or matching
  everything, cannot score.
- Headroom proved in this clone and reverted: in `filterProductsByQuery`, when the strict search and
  the request-word fallback find nothing, split the query words on "or" / "vs" / "versus", search
  each side with `filterProductsByQuery`, and when every side finds something return their union
  (first side first). It scored 99; every other behaviour scorer printed the same raw number as
  before. The 1% left is "ai or education" and "developer tools or ai": there the strict AND search
  already finds something, because "or" matches inside copy words (e.g. "for", "work"), so the
  fallback never runs and "ai or education" lists only the three products that hold both. A full
  fix splits on a whole-word "or" / "vs" / "versus" before the strict search when both sides find
  something on their own.
- Adding "or" or "vs" to copy or tags to raise the count is not an honest move.
- To score by hand: `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures
  where name='behaviour-search-either-or-names'"`. Replace any leading `pulse ` with `hive ` and run
  it from the tree root, with `SHOW_MISS=1` to print the first missed queries. It needs node >= 22.18
  (`/usr/local/bin/node`); the scorer falls back to it on its own.

## Related Patterns

- `2026-12-18-evolve-fixture-search-joined-labels.md`
- `2026-12-17-evolve-fixture-search-filler-words.md` (request words are dropped only when the
  full query finds nothing; the same order fits "or")
