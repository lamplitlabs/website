# Memory: Evolve fixture `behaviour-search-either-or-names`

**Date:** 2026-12-19  
**Type:** Convention  
**Scope:** Home-page product search (`lib/product-search.ts`, `components/product-grid.tsx`), self-improvement loop fixtures  
**Resolution:** fixed on the branch of job-20261219T103923Z-de424f. `728559a` (main) scores 0; the branch scores 100.

## Summary

Visitors who want to compare two products or two tabs type them joined by "or", "vs" or "versus":
"hive or amistio", "education or azure", "hive vs eszett". Every query word had to match one
product (AND), and the connector was neither a request word nor a split, so the grid showed "No
products match" - or, for "ai or education", only the products that hold both words - although
each side typed alone finds its products.

Score: the percentage of such queries (pairs of product names and tabs from `lib/site-data.ts`,
each joined by the connectors) whose grid lists exactly the union of what each side lists alone.

## Details

- Fix: `filterProductsByQuery` first calls `filterEitherSide`. When the folded query words hold a
  whole-word "or", "vs" or "versus" with words on both sides, each side is searched with
  `filterProductsByQuery` on its own; when every side finds at least one product, the union is
  returned (the first side's ranked order, then products later sides add, each once). Otherwise
  the old path runs unchanged: strict AND, then the request-word fallback.
- So "azure or zzqxnosuch" still finds nothing, and "azure security" / "azure and security" keep
  AND (only Azure Compliance Matrix). Tests: `tests/product-search.test.mjs`, "two products or
  tabs joined by or / vs / versus list both".
- A fallback-only sketch (split only after the strict search finds nothing) scored 99: "ai or
  education" finds products that hold both words, so the fallback never runs. Splitting before
  the strict search scores 100.
- Every other enabled lamplitlabs behaviour scorer printed the same raw number on the branch as
  on `728559a` (26 scorers, run from sqlite `evolution_fixtures` in a worktree of main and in the
  branch tree).
- To score by hand: `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures
  where project='lamplitlabs' and name='behaviour-search-either-or-names'"`. Replace the leading
  `pulse ` with `hive ` and run it from the tree root. Filter on `project='lamplitlabs'`: other
  projects hold fixtures with `behaviour-` names too.

## Related Patterns

- `2026-12-18-evolve-fixture-search-joined-labels.md`
- `2026-12-17-evolve-fixture-search-filler-words.md`
