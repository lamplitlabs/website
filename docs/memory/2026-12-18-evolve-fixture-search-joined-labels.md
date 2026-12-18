# Memory: Evolve fixture `behaviour-search-joined-labels`

**Date:** 2026-12-18  
**Type:** Convention  
**Scope:** Home-page product search (`lib/product-search.ts`, `components/product-grid.tsx`), self-improvement loop fixtures  
**Resolution:** open. `c441e2a` scores 0.

## Summary

At `c441e2a` all 25 enabled behaviour fixtures printed their full raw score (sitting 59 ran every
behaviour scorer from sqlite `evolution_fixtures`); the filler-words fix of sitting 58 had landed
(`245504a`, raw 91 of 100). The loop again had no headroom on what a visitor does, so this fixture
measures one more thing that goes wrong for visitors today.

Visitors join two words with a mark instead of a space, the way labels are written in menus and
file names: "azure/security", "compliance,azure", "dotnet+odata", "greeting cards&invitations",
"azure_compliance". The query splits only on spaces and hyphens, so "azure/security" is one word
that matches nothing, the grid is empty and the "did you mean" line offers nothing. Typed with a
space, the same two labels find the right product.

Score: the percentage of joined queries that list exactly the same products, in the same order,
as the two labels typed with a space between them. The pool is every ordered pair of one
product's tags and category from `lib/site-data.ts` (lower-cased, letters, digits and spaces only)
whose spaced query finds some but not all products: 80 pairs at `c441e2a`. Each pair is joined
seven ways (`/`, `,`, `+`, `&`, `;`, `|`, `_`), which makes 560 queries.

## Details

- Guards that score 0: fewer than 20 pairs; "zzqxnosuch", "azure/zzqxnosuch" or "zzqx,azure"
  finds anything; "azure" finds every product or fewer than 2; "draw.io" does not put
  azure-drawio-assets first; ".net" does not put edmx-tools first; "amistio.com" does not list
  amistio alone; a joined query lists every product; the source does not load. So splitting on
  dots (which would break web addresses, "draw.io" and ".net") or matching everything cannot score.
- Headroom proved in this clone and reverted: widening the split in `queryWords`
  (`lib/product-search.ts`, `.split(/[\s-]+/)` to `.split(/[\s\-/,+&;|_]+/)`) scored 100, and
  every other behaviour scorer gave the same raw number as before.
- Adding joined forms to copy or tags to raise the count is not an honest move.
- To score by hand: `sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures
  where name='behaviour-search-joined-labels'"`. Replace any leading `pulse ` with `hive ` and run
  it from the tree root. It needs node >= 22.18 (`/usr/local/bin/node`); the scorer falls back to it
  on its own.

## Related Patterns

- `2026-12-17-evolve-fixture-search-filler-words.md`
- `2026-11-04-evolve-fixture-search-punctuation-free.md` (marks typed at the edges or inside a
  name, not between two words)
