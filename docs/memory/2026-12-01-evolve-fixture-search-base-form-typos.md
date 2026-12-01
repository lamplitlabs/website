# Memory: Evolve fixture `behaviour-search-base-form-typos`

**Date:** 2026-12-01  
**Type:** Convention  
**Scope:** Product search (`lib/product-search.ts`), self-improvement loop fixtures  
**Resolution:** open. The tree after the short-word-swaps carry-over (`477944d`) scores 0: none of the 18 typos is recovered.

## Summary

This fixture measures a sixteenth search behaviour: a typo in the plain form of a word that the copy writes only
in another form. The copy has "diagrams", "documents", "citizens", "frameworks", "workflows", "exporting" and
"explaining", but never "diagram", "document", "citizen", "framework", "workflow", "export" or "explain". The
plain word finds the products through the search's own singular and verb matching. One typo in it, such as
"diaram", "docuent", "citzen", "framwork", "worklow", "exprt" or "expain", shows "No products match" and nothing
else. `suggestSpelling` builds its vocabulary from the copy's words plus their plural and -ing forms
(`inflectedForms`, `baseInflectedForms`). It never adds the singular or base form itself, so the plain word is
not in the vocabulary.

`behaviour-search-inflected-typos` covers the other direction, typos of the plural or -ing form.

## Context

- At `477944d` all fifteen earlier behaviour fixtures are at full scale, so the loop had no behaviour fixture
  with headroom. The kept rows of the last cycles moved behaviour fixtures, not hygiene ones.
- The fixture is registered in the hive fixture store, not in a repository file. Read its scorer with
  `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures where name='behaviour-search-base-form-typos'"`.

## Details

- **Pool:** a fixed list of 64 common nouns and verbs from the products' domains (training, diagram, document,
  citizen, framework, export, explain, develop, examine, ...). A word takes part when:
  - it has 6 or more letters
  - it is not itself a word of the searchable copy
  - it lists at least one product, and not every product
- **Typos:** each word yields two typos at its middle: the middle letter dropped, and the two middle letters
  swapped (when they differ). A typo that occurs anywhere in the copy is skipped. The pool is 18; a pool under 8
  scores 0.
- **Hit:** the typo, searched directly or through `suggestProductQuery`, lists a non-empty subset of the products
  that includes every product the word itself lists, and not the whole catalogue. Score = percentage of hits
  (`--scale 100`).
- **Score 0 (guards):**
  - "zzqxnosuch" or "qwertyuiop" finds or suggests anything
  - "azure zzqxnosuch" finds anything directly
  - "azure" or "hive" gets a suggestion
  - "tools" no longer finds EDMX Tools
  - the source does not load
- **Loading:** the same as the other search fixtures: Node type stripping (`/usr/local/bin/node`, 22.18 or later).
- **Moving it honestly:** in a scratch copy, `suggestSpelling` also added to the vocabulary each word's singular
  (`singularForm`), the base verb of an -ing/-ed word (`verbForms`), and the stem of an -ation/-ship noun. That
  scored 78 (14 of 18), and every other behaviour scorer kept its score. "devlop"/"deevlop" (the copy has
  "developer(s)" and "development") and "exaine"/"exmaine" ("examination") stayed unrecovered.
  - Cover it in `tests/product-search.test.mjs`.
  - Do not edit catalogue copy or tags to raise the count.

## Related Patterns

- [`2026-11-28-evolve-fixture-search-inflected-typos.md`](2026-11-28-evolve-fixture-search-inflected-typos.md):
  typos of plural and -ing words.
- [`2026-11-30-evolve-fixture-search-short-word-swaps.md`](2026-11-30-evolve-fixture-search-short-word-swaps.md):
  swaps in four-letter words.
