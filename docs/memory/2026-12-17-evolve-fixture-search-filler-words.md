# Memory: Evolve fixture `behaviour-search-filler-words`

**Date:** 2026-12-17  
**Type:** Convention  
**Scope:** Home-page product search (`lib/product-search.ts`, `components/product-grid.tsx`), self-improvement loop fixtures  
**Resolution:** open. `efd31f4` scores 11.

## Summary

At `efd31f4` all 24 enabled behaviour fixtures printed their full raw score (sitting 58 ran every
behaviour scorer from sqlite `evolution_fixtures`), and the web-address fix of sitting 57 had
landed (`161a998`). The loop again had no headroom on what a visitor does, so this fixture measures
one more thing that goes wrong for visitors today.

Visitors often type into a search box the way they would ask a person: "show me azure",
"i need developer tools", "something for celebrations", "help with compliance", "education please".
Each of these holds a word that finds products on its own. But every query word must match, and
"show", "me", "need", "help" or "please" match nothing, so the grid is empty and the "did you mean"
line offers a query that still holds a request word ("app for doctors" suggests "app for").

Score: the percentage of wrapped queries that list exactly the same products as the bare term.
The pool is each product's name and tags from `lib/site-data.ts` (lower-cased, starting and ending
with a letter or digit): 38 terms at `efd31f4`. Each is wrapped ten ways ("show me X", "i need X",
"looking for X", "find X", "X please", "something for X", "help with X", "what is X", "i want X",
"any X here"), which makes 380 queries.

## Details

- Guards that score 0: fewer than 10 terms; a bare term finds nothing or every product;
  "zzqxnosuch", "show me zzqxnosuch", "help with zzqxnosuch", "azure zzqxnosuch" or
  "find azure zzqxnosuch" finds anything; "azure" finds every product or fewer than 2; the source
  does not load. So dropping words a visitor meant ("azure zzqxnosuch") cannot score.
- Headroom proved in a scratch copy of `lib/`. When the full query finds nothing, a fallback
  searched it again without a short list of request words ("show", "me", "need", "looking", "look",
  "for", "find", "please", "something", "help", "with", "what", "is", "want", "any", "here", "an",
  "the", "to", "of", "my") and kept the full query when only request words remained. It scored 91,
  and every other behaviour scorer gave the same raw number as before.
- Two shapes to avoid, both seen in the sketch:
  - Dropping the words before the first search changed what other fixtures find
    (`behaviour-search-spelled-acronyms` fell from 100 to 88, because "interface" and "language"
    queries lost their "of"/"for" words). Searching again only when nothing is found keeps them all.
  - Single letters ("a", "i") in the list made "i want ai" lose its meaning; leave them out.
- The misses left in the sketch ("i want german", "find azure", "i need developer tools") are ones
  where the full query already finds something through a looser match, typo tolerance or a
  request word that is also in the copy. A full fix may rank them better. Adding these words to
  copy or tags to raise the count is not an honest move.
- 2026-12-25: those misses are fixed by trimming request words only at the query's edges
  (`trimRequestEdges` in `lib/product-search.ts`, an opening "i" counts before a request word)
  and searching the trimmed query first. Middle words stay, so the spelled-acronyms queries keep
  "of"/"for". Fixture 91 -> 100, every other fixture unchanged. The test "request words at the
  edges of a query never narrow it" in `tests/product-search.test.mjs` keeps it covered.
- 2026-12-26: whole questions ("what do you have for developers", "can you show me azure") still
  found nothing or too little, so REQUEST_WORDS also holds "do", "does", "you", "have", "can",
  "could", "anything", "hi", "hello" and "hey". The test "a whole sentence asks for its subject"
  keeps it covered.
- To score by hand: `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures
  where name='behaviour-search-filler-words'"`. Replace any leading `pulse ` with `hive ` and run it
  from the tree root. It needs node >= 22.18 (`/usr/local/bin/node`), and the scorer falls back to
  it on its own.

## Related Patterns

- `2026-12-16-evolve-fixture-search-web-address.md`
- Fixture `behaviour-search-stray-word-v2` (no memo) requires that "Azure zzqxnosuch" finds
  nothing and that `suggestProductQuery` offers the query without the stray word. A filler fallback
  must therefore drop only the listed request words, never an unknown word.
