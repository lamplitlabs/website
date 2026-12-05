# Memory: Evolve fixture `behaviour-search-short-word-swaps`

**Date:** 2026-11-30  
**Type:** Convention  
**Scope:** Product search (`lib/product-search.ts`), self-improvement loop fixtures  
**Resolution:** at full scale (100) since RSI sitting 42 (2026-12-01). It scored 0 at `8482e47`.

## Summary

This fixture measures a fifteenth search behaviour: a visitor who swaps two letters in a short product word.
Some product names and chips are four-letter words: **Hive**, **EDMX** (EDMX Tools), **Draw** (Draw.io Azure
assets) and **Open** (Open Source). A typo of one of them, such as "hvie", "emdx", "darw" or "oepn", shows "No
products match" and nothing else. `suggestSpelling` stops at `MIN_TYPO_LENGTH = 5`, so it never tries to
correct a four-letter word. Hive is the newest product, and visitors who come from its own site type its
four-letter name.

## Context

- At `8482e47` all fourteen earlier behaviour fixtures are at full scale (inflected-typos reached 100 in RSI
  sitting 41), so the loop had no behaviour fixture with headroom.
- Fixture is registered in the hive fixture store (it is not a repository file). Read its scorer with
  `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures where name='behaviour-search-short-word-swaps'"`.

## Details

- **Pool:** every four-letter word made only of letters that occurs in a product's name or tags (folded). A word
  takes part when it lists at least one product and not every product. That leaves hive, open, edmx and draw.
  Each word yields its swaps of two neighbouring, different letters (positions 0-1, 1-2, 2-3). A swap that
  occurs anywhere in the searchable copy is skipped. The pool is 12; a pool under 8 scores 0.
- **Hit:** the swap, searched directly or through `suggestProductQuery`, lists every product that the word itself
  lists, and not the whole catalogue. Score = percentage of hits (`--scale 100`).
- **Score 0 (guards):**
  - "zzqx", "qxzz" or "zzqxnosuch" finds or suggests anything
  - "azure zzqx" finds anything directly
  - "azure" or "hive" gets a suggestion
  - the source does not load
- **Loading:** the same as the other search fixtures. Node type stripping (`/usr/local/bin/node`, 22.18 or later).
- **Moving it honestly:** in a scratch copy, `suggestSpelling` accepts four-letter words, but corrects them only
  to a candidate of the same length with the same letters (a swap of two neighbouring letters). That scores 100.
  Keep the four-letter rule that strict: a dropped or changed letter in a word that short points at too many
  unrelated words.
  - Cover it in `tests/product-search.test.mjs`.
  - Do not edit catalogue copy or tags to raise the count.

- **Full scale (RSI sitting 42, 2026-12-01):** experiment job-20261201T081600Z-519a30 made the change above
  (`isNeighbourSwap`, `MIN_SWAP_LENGTH = 4`) as f0c6ae0. Its landing never started, so sitting 42 carried it
  over and added the test "did-you-mean: a 4-letter word with two neighbouring letters swapped is corrected".
  The fixture moved from 0 to 100, and the other fourteen behaviour fixtures kept their scores.
- **Next fixture:** `behaviour-search-base-form-typos` (see
  [`2026-12-01-evolve-fixture-search-base-form-typos.md`](2026-12-01-evolve-fixture-search-base-form-typos.md)).

## Related Patterns

- [`2026-11-28-evolve-fixture-search-inflected-typos.md`](2026-11-28-evolve-fixture-search-inflected-typos.md):
  typos of plural and -ing words.
