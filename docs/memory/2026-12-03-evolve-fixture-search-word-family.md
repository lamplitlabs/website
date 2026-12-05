# Memory: Evolve fixture `behaviour-search-word-family`

**Date:** 2026-12-03  
**Type:** Convention  
**Scope:** Product search (`lib/product-search.ts`), self-improvement loop fixtures  
**Resolution:** fixed in sitting 46 (2026-12-05). `6177092` scores 17 (2 of 12); `24989d3` scores 0;
experiment `acf15a8` (job-20261204T221333Z-8f343c), carried onto `ae7e112` in sitting 46, scores 100.

## Summary

This fixture measures an eighteenth search behaviour: a visitor types the verb or adjective of a word that the
catalogue writes only as a noun. Examples: "automate" (Hive says "Automation"), "secure" (Azure Compliance
Matrix says "Security"), "educate" (Leben in Deutschland and Eszett say "Education"), "integrate", "comply",
"communicate", "evaluate", "certify", "repeat" and "converse". Each of these shows "No products match" today,
with no hint, although the product is exactly what the visitor described.

The earlier fixtures cover other families: plurals (`behaviour-search-plural-words`), -ing/-ed forms
(`behaviour-search-verb-forms`), and the -er/-ment base word (`behaviour-search-base-form-typos`). This one
covers derivational endings: -ation/-ate, -ication/-ify, -ity/-e, -ance/-y, -ance/-ant and -ition/-eat.

## Context

- At `6177092` the other 16 behaviour fixtures score full scale, except `behaviour-search-two-slip-typos` at
  91. The loop needed a behaviour fixture with real headroom.
- The fixture is registered in the hive fixture store, not in a repository file. Read its scorer with
  `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures where name='behaviour-search-word-family'"`.
- `hive evolve measure --project lamplitlabs --tree <clone> --fixture behaviour-search-word-family` gave 0.1700
  (raw 17) on `41fac6c`, with the six held-out fixtures at 1.0.

## Details

- **Pool:** a fixed list of 49 query/noun pairs in the scorer (automate/automation, secure/security,
  comply/compliance, educate/education, ...). A pair counts when some product's searchable copy holds the noun
  and the query itself is nowhere in the copy. The pool is 12 at `6177092`; a pool under 8 scores 0.
- **Hit:** the direct search, or the hint when the direct search finds nothing, lists a product whose copy holds
  the noun and not every product. Score = percentage of hits (`--scale 100`).
- **Hits at `6177092`:** "compliant" (hint "compliance") and "specify" (hint "specific", which still lists EDMX
  Tools).
- **Misses at `6177092`:** automate, integrate, educate, communicate, evaluate, converse (hint "converte", a
  generated form, which lists EDMX Tools and not Fachsprachprüfung or Eszett), certify, secure, comply, repeat.
- **Score 0 (guards):**
  - "zzqxnosuch", "qwertyuiop", "basketball", "chocolate", "motorcycle", "restaurant", "strawberry",
    "everything", "painting", "dinosaurs", "pineapple", "celebrate", "decorate", "marinate", "hibernate",
    "rotate", "donate", "procure", "endure", "multiply" or "terrify" finds or suggests anything. The -ate,
    -ure and -ify words keep a rule that turns every verb into a noun from firing on words the copy lacks.
  - "Azure zzqxnosuch" finds anything directly
  - "azure", "hive" or "Compliance" gets a suggestion
  - the source does not load
- **Loading:** the same as the other search fixtures: Node type stripping (`/usr/local/bin/node`, 22.18 or later).
- **Moving it honestly:** teach `baseForms` (or a sibling next to it in `lib/product-search.ts`) the verb or
  adjective behind each derived noun in the copy. Examples: "automation" → "automate", "certification" →
  "certify", "security" → "secure", "compliance" → "comply", "repetition" → "repeat". Add those forms to the
  search word forms or the hint vocabulary, so the query lists the noun's product.
  - Prefer a direct match (the products listed, as "learning" lists "learn") where the form is exact. A hint is
    acceptable.
  - Cover it in `tests/product-search.test.mjs`.
  - Do not edit catalogue copy or tags to raise the count.
  - Re-run every behaviour scorer: the guards above and the other fixtures must keep their scores.

## Related Patterns

- [`2026-12-01-evolve-fixture-search-base-form-typos.md`](2026-12-01-evolve-fixture-search-base-form-typos.md):
  the -er/-ment base word, the nearest existing rule.
- [`2026-12-02-evolve-fixture-search-two-slip-typos.md`](2026-12-02-evolve-fixture-search-two-slip-typos.md):
  the previous fixture, landed this sitting.
