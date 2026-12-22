# Memory: Evolve fixture `behaviour-search-audience-names`

**Date:** 2026-12-22  
**Type:** Convention  
**Scope:** Home-page product search (`lib/product-search.ts`, `components/product-grid.tsx`), audience cards (`lib/audiences.ts`), self-improvement loop fixtures  
**Resolution:** fixed in `f097aea` (job-20261222T104019Z-69c9b9, `withAudienceNames` in `lib/audiences.ts` plus whole-word audience matching in `lib/product-search.ts`): 100, with every other behaviour fixture unchanged

## Summary

At `0424c0d` all 29 enabled behaviour fixtures print their full raw score. The roadmap-notes fix of
sitting 62 landed as `834fc26` (PR #99), and `behaviour-search-roadmap-notes` prints 100. The ballot
holds no eligible card, so the loop had no search headroom left.

Under the homepage hero, five photo cards name who the products are for (`lib/audiences.ts`,
`components/home/audience-section.tsx`): Doctors, Future citizens, German learners, Engineering
teams, Friends and family. Each card links to its products. A visitor who has just read a card and
types its name into the product search often gets nothing:

- "friends", "family" and "friends and family" do not find Amistio. "family" lists Lamplit Light,
  because its long description says "The family started with a German language tutor".
- "future citizens" finds nothing and offers a did-you-mean. "future" finds nothing at all.
- "engineering teams" finds nothing and offers developer-tools. "teams" lists three Azure and EDMX
  tools, but not Hive, Developer Tools or Lamplit Light.
- "doctors", "german learners" and "learners" already work, because the product copy uses those words.

Score: the share of (query, product) pairs where the query lists that card's product without
listing the whole catalogue. The queries are each audience name in lower case, plus each of its
words with 4 or more letters ("future", "engineering", "friends", "family" ...): 14 queries and 31
pairs, 12 of them hit today. A full audience name ("engineering teams") must also list no product
outside that card, so a broad match cannot score.

## Details

- The scorer loads the products through `withAudienceNames(products)` from `lib/audiences.ts` when
  that export exists. At HEAD it does not exist, and the scorer then searches the plain catalogue.
  The function returns each product with an `audiences: string[]` field, which holds the names of
  the cards that list it. The grid would pass these enriched products to `ProductGrid`.
- A sketch scored 100 and left every other enabled behaviour scorer's raw number unchanged. It
  added `withAudienceNames` to `lib/audiences.ts`. In `lib/product-search.ts` it added
  `audiences?: string[]` to `SearchableProduct`, plus one more `hit` source in
  `matchesProductQuery`: `copyWords(product.audiences ?? []).has(form)`. That matches whole words
  only, the same way as the roadmap note. The helper alone, without the search change, still
  scores 39.
- Guards that score 0: fewer than 5 audiences or 12 queries; the enriched list differs from
  `products` in length, order, slug or description (the helper must only add a field); "zzqxnosuch"
  or "zzqxnosuch family" finds anything; "hive" or "amistio" lists anything but its own product;
  "azure security" stops listing azure-compliance-matrix alone; "azure" finds fewer than 2 products
  or every product; the source does not load.
- Writing "friends" or "family" into Amistio's tags or description to raise the count is not an
  honest move. Neither is renaming a card. The card names are visitor-facing copy that the owner
  chose (docs/features/homepage-photo-hero.md).
- To score by hand: `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures
  where project='lamplitlabs' and name='behaviour-search-audience-names'"`. Run it from the tree
  root, with `SHOW_MISS=1` to print the missed pairs. It needs node >= 22.18
  (`/usr/local/bin/node`), and the scorer falls back to that on its own.

## Related Patterns

- `2026-12-21-evolve-fixture-search-roadmap-notes.md` (the same whole-word matching for another page text)
- `2026-12-15-evolve-fixture-search-status-labels.md`
