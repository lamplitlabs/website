# Memory: Evolve fixture `behaviour-search-web-address`

**Date:** 2026-12-16  
**Type:** Convention  
**Scope:** Home-page product search (`lib/product-search.ts`, `components/product-grid.tsx`), self-improvement loop fixtures  
**Resolution:** open. `11acdb9` scores 19 (5 of 27 queries).

## Summary

At `11acdb9` all 23 behaviour fixtures scored full marks (sitting 57 ran every behaviour scorer from
sqlite `evolution_fixtures`), so the loop again had no headroom on what a visitor does. This fixture
measures one more thing a visitor does that goes wrong today.

People often know a product by its web address: they saw "amistio.com" on an invitation,
"kenntnistrainer.de" in a forum post or "hivefleet.dev" in a README. When they type or paste that
address into the home-page search, nothing comes up. `queryWords` splits the query only on spaces
and hyphens, so "amistio.com" stays one word, and no word of the copy starts with it. Pasting it
with `https://` in front does the same. "fachsprachtrainer.de" and the bare name "fachsprachtrainer"
find nothing at all, although that is the address the Fachsprachprüfung card links to. Only the
bare site names that are the same as a product name or tag ("amistio", "hivefleet", "edmx") work.

Score: the percentage of pool queries for which `filterProductsByQuery(products, query)` lists the
product that owns the address first. The pool is, for each product in `lib/site-data.ts`, the host
of `url` and `websiteUrl` without `www.`, the same host with its scheme, and the first part of a
two-part host: 27 queries at `11acdb9`.

## Details

- Guards that score 0: fewer than 20 queries; "zzqxnosuch" finds anything; "azure" finds every
  product or fewer than 2; "com" or any pool query finds every product; the source does not load.
- Headroom proved in a scratch copy of `lib/`: a sketch read a query that looks like a web address
  (optional scheme, optional `www.`, dotted host, optional path) as its host and listed the products
  whose `url` or `websiteUrl` has that host. It scored 96, and every other search scorer gave the
  same raw number as before. The one miss left is the bare site name "fachsprachtrainer", which a
  full fix should also cover. The honest move is that query reading, covered in
  `tests/product-search.test.mjs`. Adding addresses to copy or tags to raise the count is not.
- `SearchableProduct` has no `url` today, so the fix adds the optional `url` and `websiteUrl` to it.
  `components/product-grid.tsx` already passes whole `Product` objects.
- To score by hand: `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures
  where name='behaviour-search-web-address'"`. Replace its leading `pulse ` with `hive ` and run it
  from the tree root. It needs node >= 22.18 (`/usr/local/bin/node`), and the scorer falls back to
  it on its own.

## Related Patterns

- `2026-12-15-evolve-fixture-search-status-labels.md`
- `2026-11-06-evolve-fixture-search-joined-names.md`
