# Memory: Evolve fixture `behaviour-search-two-slip-typos`

**Date:** 2026-12-02  
**Type:** Convention  
**Scope:** Product search (`lib/product-search.ts`), self-improvement loop fixtures  
**Resolution:** 91 (29 of 32) with `6177092` (RSI sitting 44); `cc68183` scored 0.

## Summary

This fixture measures a seventeenth search behaviour: two slips in one long product word. Visitors type
"architecture", "compliance", "automation", "sovereign" or "integration" in full, and long words are the ones
that get two slips. Examples: "archtecure" (two letters dropped), "intgraiton" (a letter dropped and two
letters swapped). `suggestSpelling` corrects a word only when it is one edit away from a catalogue word
(`isTypoOf`). So each of these queries shows "No products match" and nothing else.

`behaviour-search-typo-tolerant-v2` covers a single slip in the same words.

## Context

- At `cc68183` all sixteen earlier behaviour fixtures score full scale. The base-form fixture went 0 → 100 in
  `6ce5a31`, and the short-word-swaps fixture went 0 → 100 in `477944d`, so the loop had no behaviour fixture
  with headroom.
- The fixture is registered in the hive fixture store, not in a repository file. Read its scorer with
  `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures where name='behaviour-search-two-slip-typos'"`.

## Details

- **Pool:** every word of 8 or more letters in a product's `name` or `tags`, folded and split on
  non-alphanumerics. Each word yields two typos:
  - the letter at one third and the letter at two thirds dropped
  - the letter at one third dropped, and the letter at two thirds swapped with the one after (when they differ)
- **Skipped:** a typo that occurs anywhere in the searchable copy. The pool is 32 at `cc68183`; a pool under 8
  scores 0.
- **Hit:** the direct search, or the hint when the direct search finds nothing, lists the word's product and not
  every product. Score = percentage of hits (`--scale 100`).
- **Score 0 (guards):**
  - "zzqxnosuch", "qwertyuiop", "basketball", "chocolate", "motorcycle", "restaurant", "strawberry",
    "everything", "painting", "dinosaurs" or "pineapple" finds or suggests anything
  - "Azure zzqxnosuch" finds anything directly
  - "azure", "hive" or "Compliance" gets a suggestion
  - the source does not load
- **Loading:** the same as the other search fixtures: Node type stripping (`/usr/local/bin/node`, 22.18 or later).
- **Moving it honestly:** in a scratch copy, the change below scored 91 (29 of 32), and every other search
  scorer kept its score.
  - **When:** only when no candidate is one edit away.
  - **Typed word:** 7 or more letters.
  - **Accepted candidate:**
    - 8 or more letters
    - written in the copy (not a generated plural, -ing or base form)
    - the same first letter
    - two edits away (optimal string alignment, where a swap of neighbours counts as one edit)
  - **Why "written in the copy":** generated forms let "painting" suggest "patienting" and "everything" suggest
    "everying".
  - **Still missed:** "trinng", "laguge" and "seurty", whose words have 8 letters but whose typos have only 6.
  - Cover it in `tests/product-search.test.mjs`.
  - Do not edit catalogue copy or tags to raise the count.
- **Landed (RSI sitting 44, 2026-12-03):** experiment job-20261202T112935Z-a8cdc6 built exactly that change
  (`f799602` on `evolve/20261202T105804Z-lamplitlabs-lead-rsi-2`), was verified, and then sat "in flight" for
  about 23 hours with no land event. Sitting 44 carried it over as `6177092` and added the test `41fac6c`.
  - The fixture went 0 → 91. The other 16 behaviour scorers are unchanged on `24989d3` and `6177092`.
  - The 29 of 32 stays: the three misses are 6-letter typos of 8-letter words, below the 7-letter floor.
    Lowering the floor is a separate change; it must keep "painting" and the other guard words quiet.
- **Next fixture:** `behaviour-search-word-family` (see
  [`2026-12-03-evolve-fixture-search-word-family.md`](2026-12-03-evolve-fixture-search-word-family.md)).

## Related Patterns

- [`2026-11-05-evolve-fixture-search-typo-tolerant.md`](2026-11-05-evolve-fixture-search-typo-tolerant.md):
  one slip in the same long words.
- [`2026-12-01-evolve-fixture-search-base-form-typos.md`](2026-12-01-evolve-fixture-search-base-form-typos.md):
  one slip in a base form the copy does not write.
