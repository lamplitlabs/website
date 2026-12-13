# Memory: Evolve fixture `behaviour-search-spelled-acronyms`

**Date:** 2026-12-13  
**Type:** Convention  
**Scope:** Home-page product search (`lib/product-search.ts`, `components/product-grid.tsx`), self-improvement loop fixtures  
**Resolution:** open. `e433495` scores 0 (0 of 8 pairs).

## Summary

At `e433495` every behaviour fixture except the scaled search counts scored full marks (sitting 54 ran
all 20 behaviour scorers from sqlite `evolution_fixtures`; `behaviour-search-us-uk-spelling` reached 100
with B-042). The loop had no headroom left on what a visitor does, so this fixture measures one more
thing a visitor does that fails today.

A visitor types out in full a term the catalogue copy writes only as its acronym. "artificial
intelligence" finds nothing ("No products match"), although six cards say "AI". The same goes for
"javascript object notation" (JSON), "universally unique identifier" (UUID), "windows subsystem for
linux" (WSL, Hive), "payment card industry" (PCI) and "health insurance portability and accountability
act" (HIPAA, Azure Compliance Matrix).

Score: the percentage of pool pairs where `filterProductsByQuery(products, phrase)` lists every product
whose copy has the acronym as a whole word. The pool is the scorer's fixed acronym=phrase list (22
pairs) cut down to the acronyms the copy holds: 8 at `e433495`.

## Details

- Guards that score 0: fewer than 6 pool pairs; a nonsense query (`zzqxnosuch`, also next to
  "artificial" or "intelligence") finds anything; "azure", "intelligence", "machine", a phrase or an
  acronym finds every product; "assets", "tools" or "medical" stop finding their product; typing the
  acronym itself stops finding a product whose copy has it.
- Headroom proved in this clone: a throwaway sketch in `queryWords` that rewrites the 8 phrases to
  their acronym before splitting scored 100 with every guard passing. It was reverted. The honest move
  is a small fixed phrase-to-acronym table in `lib/product-search.ts`, used as one more fallback form,
  covered in `tests/product-search.test.mjs`; adding phrases to catalogue copy or tags is not.
- The request text has no word of 35 characters or more (`hive evolve fixture add` refuses long
  tokens). The fixture's name is shorter than the request heading for the same reason.
- To score by hand: `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures
  where name='behaviour-search-spelled-acronyms'"`, then run that command from the tree root. It needs
  node >= 22.18 (`/usr/local/bin/node`); the scorer falls back to it on its own.

## Related Patterns

- `2026-12-05-evolve-fixture-related-same-category.md`
- `2026-12-03-evolve-fixture-search-word-family.md`
