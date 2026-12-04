# Memory: Evolve fixture `behaviour-search-inflected-typos`

**Date:** 2026-11-28  
**Type:** Convention  
**Scope:** Product search (`lib/product-search.ts`), catalogue (`lib/site-data.ts`), self-improvement loop fixtures  
**Resolution:** at full scale (100) since RSI sitting 41 (2026-11-30). It was 47 at `9e0d41d` and 87 after `cafeb50`.

## Summary

This fixture measures a fourteenth search behaviour. People make a typo in the word as they actually type it,
which is often a plural or an -ing form: "develping", "leanring", "tetsing", "integrtions", "certifiations",
"devces", "souces". The search handles each move alone: it finds "developing" (verb forms), "integrations"
(plurals), and it corrects a one-letter typo of a word in the catalogue ("complance" -> "compliance"). It does not
combine them. "develping" shows "No products match" with no "Showing results for ... instead" hint, while
"developing" lists five products.

## Context

- `suggestSpelling` in `lib/product-search.ts` compares the typed word only with words that occur in the catalogue
  copy. "developing" and "integrations" are not in the copy, so a typo of either has no candidate one edit away.
- When this fixture was added, the other thirteen behaviour fixtures scored 1.0 on the tree with the agets/assts
  fix. No behaviour fixture had headroom, and every kept row since B-033 moved one fixture only.

## Details

- **Pool:** 30 fixed English nouns in the plural (training, language, integration, certification, device,
  source, ...) and 30 fixed everyday verbs in their -ing form (learn, test, develop, generate, review, build,
  teach, ...). A form takes part when it has 7 or more letters and lists at least one product but not all of them.
- **Typos:** each form yields up to two typos at its middle: one letter dropped, and two neighbouring letters
  swapped. A typo that occurs anywhere in the catalogue copy is skipped.
- **Hit:** the typo, searched directly or through `suggestProductQuery`, lists every product that the correct
  form lists, and not the whole catalogue. The score is the percentage of hits (`--scale 100`). It is 0 when
  fewer than 30 typos qualify.
- **Score 0 (guards):**
  - `zzqxnosuch`, `zzqxnosuching`, `zzqxnosuchs` or `qwertyuiops` finds or suggests anything
  - `azure zzqxnosuching` finds anything
  - `azure` or `trainings` gets a suggestion (both match already)
  - `tools` stops finding EDMX Tools
  - `suggestProductQuery` is missing, or the source does not load
- **Loading:** the same as the other search fixtures. It imports `lib/site-data.ts` and `lib/product-search.ts`
  with Node type stripping (Node 22.18 or later, so `/usr/local/bin/node`). An empty tree prints 0.
- **Moving it honestly:** in a scratch copy, `suggestSpelling` also adds the plural and the -ing form of each
  catalogue word of 4 or more letters to its vocabulary. That scores 85 and leaves the other thirteen behaviour
  fixtures at full scale.
  - Cover it in `tests/product-search.test.mjs`.
  - Do not edit catalogue copy or tags to raise the count.
- **Landed (RSI sitting 40, 2026-11-29):** experiment job-20261128T121827Z-dac83e built this as `7a3e020` on
  `evolve/20261128T115745Z-lamplitlabs-lead-rsi-2` (`inflectedForms`: plural, -ing, and the -ing verb of an -er or
  -ment noun). The lane never measured it, because it was busy with other projects' landings, so sitting 40
  carried it over with the test "did-you-mean: a typo in a plural or -ing word is corrected to that form".
  The fixture moved from 47 to 87, and the other thirteen behaviour fixtures kept their scores.
  - Still missed: doubled consonants ("planning", "shopping") and forms that the vocabulary does not derive.
- **Full scale (RSI sitting 41, 2026-11-30):** ten typos still failed at `6b844fc`: "docuents", "docmuents",
  "documnting", "docuemnting", "citiens", "citziens", "expoting", "exproting", "explaning" and "explianing". The
  search finds "documents", "citizens", "exporting" and "explaining", but the copy has those words only as
  "documentation", "citizenship", "exported" and "explains", so they never reached the hint vocabulary. The new
  `baseInflectedForms` adds the plural and -ing forms of a catalogue word's base:
  - its singular
  - its base verb, for the -ing form only
  - the root noun of a -ship noun, or of an -ation noun after nt/rm/lt/pt/st
  The fixture moved from 87 to 100, and the other thirteen behaviour fixtures kept their scores. Test: "did-you-mean:
  a typo of an inflected word the copy has only in another form is corrected".
- **Next fixture:** `behaviour-search-short-word-swaps` (see
  [`2026-11-30-evolve-fixture-search-short-word-swaps.md`](2026-11-30-evolve-fixture-search-short-word-swaps.md)).

## Related Patterns

- [`2026-11-05-evolve-fixture-search-typo-tolerant.md`](2026-11-05-evolve-fixture-search-typo-tolerant.md):
  one-letter typos of catalogue words.
- [`2026-11-22-evolve-fixture-search-plural-words.md`](2026-11-22-evolve-fixture-search-plural-words.md):
  plurals typed correctly.
