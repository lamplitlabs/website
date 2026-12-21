# Memory: Evolve fixture `behaviour-search-roadmap-notes`

**Date:** 2026-12-21  
**Type:** Convention  
**Scope:** Home-page product search (`lib/product-search.ts`, `components/product-grid.tsx`), catalogue (`lib/site-data.ts` `roadmapNote`), self-improvement loop fixtures  
**Resolution:** open: HEAD `47cd020` scores 43 of 100; fix queued as job-20261221T103249Z-660e7f

## Summary

At `47cd020` all 28 enabled behaviour fixtures print their full raw score. The possessive fix of
sitting 61 has landed as `99e0fa7` (PR #98), and `behaviour-search-possessive-words` prints 100. The ballot is empty again,
so the loop had no search headroom left.

Each in-development product has a `roadmapNote`. The detail page shows it next to the status badge
(`app/products/[slug]/page.tsx`), and `tests/site-data.test.mjs` requires it, because it tells a
visitor what is happening and where to look. The home-page search does not read it.
`rawFields` / `productCopyWords` in `lib/product-search.ts` cover the name, title, description,
tags, longDescription, highlights, category and status, but not `roadmapNote`. So a visitor who
types the words the site uses to explain a product's state gets "No products match":

- "android", "google play" and "website" find nothing, although Eszett's note says "The Android app
  is in internal testing on Google Play ... free to read on the website". Eszett's
  `operatingSystem` is "Android", too.
- "twelve languages" and "internal testing" only offer a did-you-mean.
- Lamplit Light's "published" and "first light" find nothing either.

Score: the percentage of queries that list the note's product without listing the whole catalogue.
The pool is every product with status "In development" and a `roadmapNote` (2 at `47cd020`). From
each note it takes every folded word of 5+ letters, plus every adjacent pair of 4+-letter words
("google play", "internal testing", "twelve languages"): 51 queries, 22 of them hit today.

## Details

- Guards that score 0: fewer than 2 notes or 30 queries; "zzqxnosuch" or "zzqxnosuch android" finds
  anything (an unknown word must still find nothing); "hive" or "amistio" lists anything but its own
  product; "azure security" stops listing azure-compliance-matrix alone; "azure" finds fewer than 2
  or every product; the source does not load. So matching everything cannot score.
- A sketch scored 100 and left every other enabled behaviour scorer's raw number unchanged. It adds
  `roadmapNote?: string` to `SearchableProduct`, and in `matchesProductQuery` it adds one more `hit`
  source: the note's whole words, `copyWords([product.roadmapNote ?? ""]).has(form)`. That is three
  added lines.
- The note has to match whole words. A first sketch that added `roadmapNote` to `rawFields`
  (word-start matching) took `behaviour-search-label-precision` from 100 to 98, because "web" then
  matched "website" in Eszett's note, and the Web tag query listed Eszett. Whole-word matching keeps
  it at 100.
- Moving a roadmap note's words into the description or the tags to raise the count is not an honest
  move. Neither is a note written for search: the note is the visitor-facing line, and it stays
  as the product owner writes it.
- To score by hand: `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures
  where project='lamplitlabs' and name='behaviour-search-roadmap-notes'"`. Run it from the tree
  root, with `SHOW_MISS=1` to print the missed queries. It needs node >= 22.18
  (`/usr/local/bin/node`), and the scorer falls back to that on its own.

## Related Patterns

- `2026-12-15-evolve-fixture-search-status-labels.md` (the status badge became searchable the same way)
- `2026-12-20-evolve-fixture-search-possessive-words.md`
