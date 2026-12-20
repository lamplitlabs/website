# Memory: Evolve fixture `behaviour-search-possessive-words`

**Date:** 2026-12-20  
**Type:** Convention  
**Scope:** Home-page product search (`lib/product-search.ts`, `components/product-grid.tsx`), self-improvement loop fixtures  
**Resolution:** fixed by job-20261220T103315Z-172a3c (`queryWords` in `lib/product-search.ts` folds curly apostrophes and drops a final `'s`): raw 100, up from 20 at `250665b`; every other enabled behaviour scorer unchanged.  

## Summary

At `250665b` all 27 enabled behaviour fixtures printed their full raw score (sitting 61 ran every
behaviour scorer from sqlite `evolution_fixtures`). The either-or fix of sitting 60 had landed
(`d823bec`, PR #96, raw 100). The loop again had no headroom on what a visitor does, so this fixture
measures one more thing that goes wrong for visitors today.

A visitor writes a product, tab or tag word as a possessive: "hive's", "kenntnistrainer's",
"education's", "languages'". A phone keyboard also types the curly apostrophe (U+2019), so
"valentine’s day" or "mother’s day" arrive with ’ where the copy has a straight '. Today the query
word keeps its apostrophe and "s" ("hive's" folds to "hives", "valentine’s" stays as typed), so:

- 66 of the 90 possessive word queries get "No products match" plus a "did you mean" line (e.g.
  "hive's" -> "hives", "mother’s day" -> "mothers day"); 6 get an empty grid with no suggestion
  ("google's", "fachsprachtrainer's"); 18 work (mostly plural words with a trailing apostrophe).
- "valentine's day" (straight) finds Amistio, while "valentine’s day" (curly, as an iPhone types it)
  does not.

Score: the percentage of possessive queries whose grid lists exactly what the plain word lists
(same products, same order). The pool is every lower-cased word (3+ letters) of a product name,
category or tag in `lib/site-data.ts` that finds some but not all products: 45 words at `250665b`.
Each word is typed as `word's` and `word’s` (or `words'` / `words’` when it already ends in s):
90 queries. Seven more come from the copy itself: every `word's` (+ next word) phrase in the
searched fields that finds some but not all products ("valentine's day", "guest's phone", ...),
typed with the curly apostrophe, compared with the straight one: 97 queries.

## Details

- Guards that score 0: fewer than 15 words or 4 copy phrases; "zzqxnosuch's" or "zzqxnosuch’s"
  finds anything (stripping must not make an unknown word match); "azure security" stops listing
  azure-compliance-matrix alone; "hive" or "amistio" lists anything but its own product; "azure"
  finds fewer than 2 or every product; a plain word finds nothing; the source does not load. So
  matching everything cannot score.
- A sketch scored 100 and left every other enabled behaviour scorer's raw number unchanged: in
  `queryWords` (`lib/product-search.ts`), before the edge-punctuation strip, map U+2018, U+2019,
  U+02BC and the backtick to `'`, then drop a final `'s` from each query word. The edge strip then
  removes a trailing `'` ("languages'"). Copy words keep their own apostrophes; only the query
  changes.
- In the isolated measure (`hive evolve measure --tree`) the fixture scored 0.20 and the held-out
  set 6/6 at 1.0. A fix is queued as job-20261220T103315Z-172a3c.
- Adding possessive forms to copy or tags to raise the count is not an honest move.
- To score by hand: `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures
  where project='lamplitlabs' and name='behaviour-search-possessive-words'"`. Replace any leading
  `pulse ` with `hive ` and run it from the tree root, with `SHOW_MISS=1` to print the first missed
  queries. It needs node >= 22.18 (`/usr/local/bin/node`); the scorer falls back to it on its own.

## Related Patterns

- `2026-12-19-evolve-fixture-search-either-or-names.md`
- `2026-11-19-evolve-fixture-search-edge-punctuation.md` (the edge strip the fix runs before)
