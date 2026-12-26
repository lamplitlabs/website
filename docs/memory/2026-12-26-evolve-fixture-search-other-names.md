# Memory: Evolve fixture `behaviour-search-other-names`

**Date:** 2026-12-26  
**Type:** Convention  
**Scope:** Home-page product search (`lib/product-search.ts`), self-improvement loop fixtures  
**Resolution:** open (RSI sitting 67 registered the fixture; it scores 0)

## Summary

With `behaviour-search-as-you-type` at 100, every enabled behaviour fixture is at its ceiling and
none can show an improvement. Visitors still get "No products match" when they type the everyday
other name of something the catalogue carries: dotnet (.NET), xmas (Christmas), bday (birthday),
smartphone and cellphone (phone), on-premises (on-prem), physician (doctor), marriage (wedding),
programmer (developer).

## What it measures

The share of 16 pairs, such as "xmas card" and "christmas card", whose two lists are equal in
content and order. It prints 0 when a guard query ("zzqxnosuch", "xmas azure", "physician azure",
"dotnet birthday") lists anything, or when fewer than 10 of the catalogue words still list a product.

A sketch that rewrites the other name to the catalogue's word before matching scored 100, and
mapping "xmas" to nothing tripped the guards and scored 0.

## Notes for the fix

- The score is all or nothing per pair, so a table with a few entries already moves it.
- "guid" is not a pair: it is also the start of "guide", which Kenntnistrainer's copy uses.
- Leave out names of things no product does (kubernetes, passport): listing nothing is right there.
- `lib/product-search.ts` already has a table of this kind for spelled acronyms (`SPELLED_ACRONYMS`).
