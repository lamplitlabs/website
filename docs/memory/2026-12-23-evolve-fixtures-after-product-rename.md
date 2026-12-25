# Memory: A product rename can zero a search fixture

**Date:** 2026-12-23  
**Type:** Lesson  
**Scope:** Self-improvement loop fixtures, catalog (`lib/site-data.ts`), product search (`lib/product-search.ts`)  
**Resolution:** resolved (RSI sitting 64: fixtures `behaviour-search-punctuation-free-v3` and `behaviour-search-joined-names-v2` registered, old ones disabled)  

## Summary

Renaming Lamplit Light to Forge (`34c4888`, TASK-338) did not break search, but two behaviour fixtures that named the product read it as a regression: one scored 0 and the other 10 of 13.

## Context

The search fixtures run the real `filterProductsByQuery` over the real `products`. Some of them use a product's display name as a guard or as the source of their cases. The cached baselines in `hive evolve status` still said 1.0, so nobody saw the drop until RSI sitting 64 ran every scorer by hand on `4bb1327`:

- `behaviour-search-punctuation-free-v2` had the guard `"self-hosted"` must find `"Lamplit Light"`. After the rename no product has that name, so the guard failed and the whole fixture printed 0, even though `"selfhosted"` still finds Forge. An experiment that improved search would have looked like a 0.
- `behaviour-search-joined-names` builds its cases from every product name of two or more words. "Forge" is one word, so three cases (`light`, `lamplitlight`, `lamplit-light`) went away and the score read 10/13 on a search that finds all ten remaining cases.

## Details

- **What was done:** `behaviour-search-punctuation-free-v3` uses the same scorer but matches products by **slug** (`light`, `eszett`, `azure-drawio-assets`) in the guards and the per-product count. The rename kept the slug on purpose ([forge-product-rename.md](../features/forge-product-rename.md)). Its scale is 34, the cases on `4bb1327`. `34c4888~1` scores 33/34. `behaviour-search-joined-names-v2` is the same scorer on scale 10. Both score 1.0 on `4bb1327`, and v2 of punctuation-free and v1 of joined-names are disabled.
- **Rule for new fixtures:** pin guards and expected products to `p.slug`, never to `p.name`. Slugs are published URLs and stay when the name changes.
- **When a product is renamed, removed or added:** run every behaviour scorer on the commit before and the commit after. A fixture whose raw score passes its scale needs a rescale. One that drops while search did not change needs a repin. Register a `-vN` copy with the new scale or guard and disable the old one, because fixtures are never deleted.
- **Cached baselines lag.** `hive evolve status` shows the scores from the last daemon measure, so a fixture can read 1.0 there while it scores 0 on HEAD. To check the current HEAD, run the scorers yourself. Read them with `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures where name=..."`. Four enabled scorers still start with `pulse `; replace that with `hive `, because `pulse` is not on a worker's PATH.

## Related Patterns

- [Adding a product touches more than the catalog](2026-11-27-product-addition-checklist.md)
- [Evolve fixture: search punctuation-free](2026-11-04-evolve-fixture-search-punctuation-free.md)
- [Evolve fixture: search joined names](2026-11-06-evolve-fixture-search-joined-names.md)

## Impact

- Experiments that change `lib/product-search.ts` are measured again against fixtures that can move, instead of one stuck at 0 and one stuck at 10/13.
