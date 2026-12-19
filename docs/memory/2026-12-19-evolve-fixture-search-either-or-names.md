# Memory: Evolve fixture `behaviour-search-either-or-names`

**Date:** 2026-12-19  
**Type:** Convention  
**Scope:** Home-page product search (`lib/product-search.ts`, `components/product-grid.tsx`), self-improvement loop fixtures  
**Resolution:** fixed on the branch of job-20261219T103923Z-de424f. `728559a` (main) scores 0; the branch scores 100.

## Summary

At `728559a` all 26 enabled behaviour fixtures printed their full raw score (sitting 60 ran every
behaviour scorer from sqlite `evolution_fixtures`). The joined-labels fix of sitting 59 had landed
(`52bb53f`, raw 100). The loop again had no headroom on what a visitor does, so this fixture
measures one more thing that goes wrong for visitors today.

A visitor names two products or two category tabs and joins them with "or", "vs" or "versus":
"hive or amistio", "education or azure", "hive vs eszett", the way people ask to see either one or
to compare two tools. Every query word had to match one product (AND), and "or", "vs" and "versus"
are not request words. So no product held every word, the grid said "No products match" - or, for
"ai or education", only the products that hold both words - and the "did you mean" line offered
one side only ("hive or" -> Hive). Typed alone, each side finds its own products.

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
- Fix: `filterProductsByQuery` first calls `filterEitherSide`. When the folded query words hold a
  whole-word "or", "vs" or "versus" with words on both sides, each side is searched with
  `filterProductsByQuery` on its own; when every side finds at least one product, the union is
  returned (the first side's ranked order, then products later sides add, each once). Otherwise
  the old path runs unchanged: strict AND, then the request-word fallback.
- So "azure or zzqxnosuch" still finds nothing, and "azure security" / "azure and security" keep
  AND (only Azure Compliance Matrix). Tests: `tests/product-search.test.mjs`, "two products or
  tabs joined by or / vs / versus list both".
- A fallback-only sketch (split only after the strict search and the request-word fallback find
  nothing) scored 99. The 1% left is "ai or education" and "developer tools or ai": there the
  strict AND search already finds something, because "or" matches inside copy words (e.g. "for",
  "work"), so the fallback never runs and "ai or education" lists only the three products that
  hold both. Splitting on a whole-word connector before the strict search scores 100.
- Every other enabled lamplitlabs behaviour scorer printed the same raw number on the branch as
  on `728559a` (26 scorers, run from sqlite `evolution_fixtures` in a worktree of main and in the
  branch tree).
- Adding "or" or "vs" to copy or tags to raise the count is not an honest move.
- To score by hand: `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures
  where project='lamplitlabs' and name='behaviour-search-either-or-names'"`. Replace any leading
  `pulse ` with `hive ` and run it from the tree root, with `SHOW_MISS=1` to print the first missed
  queries. Filter on `project='lamplitlabs'`: other projects hold fixtures with `behaviour-` names
  too. It needs node >= 22.18 (`/usr/local/bin/node`); the scorer falls back to it on its own.

## Related Patterns

- `2026-12-18-evolve-fixture-search-joined-labels.md`
- `2026-12-17-evolve-fixture-search-filler-words.md` (request words are dropped only when the
  full query finds nothing; the either-or split runs before that strict search)
