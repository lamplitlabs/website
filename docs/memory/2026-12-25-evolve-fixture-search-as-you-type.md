# Memory: Evolve fixture `behaviour-search-as-you-type`

**Date:** 2026-12-25  
**Type:** Convention  
**Scope:** Home-page product search (`lib/product-search.ts`, `components/product-grid.tsx`), self-improvement loop fixtures  
**Resolution:** open (RSI sitting 66 registered the fixture; 91 at `067e5b2`, isolated `hive evolve measure --tree` 0.9100)  
**Update 2026-12-26 (RSI sitting 67):** resolved, 91 to 100. A match across a word gap in body copy
must now end where a word ends (names and tags may still be typed joined and half finished), and
products whose tag or category starts with the typed letters come before products that only mention
the word. The status badge is left out of that rule, or "deve" would lift "In development" products
above Developer Tools.

## Summary

At `067e5b2` 22 of the 30 enabled behaviour fixtures print 100 raw. Five more print above their
scale (card-labels-v2 22/20, finds-features-v2 45/41, multiword-tags-v2 72/60, stray-word-v2
144/120, typo-tolerant-v2 68/58), so they score 1.0 and cannot show a change. Only
`behaviour-search-filler-words` (91) has headroom, and its card is being written. The loop needed
one more fixture that measures what the visitor sees.

The product grid filters on every keystroke (`components/product-grid.tsx` calls
`filterProductsByQuery` from the input's `onChange`). So a visitor sees a list for every half-typed
word, and that list was never measured. ("forg" lists Eszett through "for Goethe".) At `067e5b2`:

- "forg" and "forge" list Leben in Deutschland, because its title "Citizenship test prep **for
  G**ermany" joined is "forgermany". "forg" also lists Eszett the same way. Neither product has a
  word that starts with "forg".
- "lang" to "languag" put Forge first and Fachsprachprüfung (tag Language) third.
- "germ", "germa" and "german" put Forge (or Eszett) above Leben in Deutschland (tag Germany).
- "trai" and "train" put Forge above Kenntnistrainer (tag Training).
- "deve" to "develop" put Forge and Eszett among Developer Tools, Hive and EDMX Tools.
- "card" puts Eszett ("flashcards") above Amistio (tag Greeting Cards).
- "inte" puts three products above Leben in Deutschland (tag Integration).

## The fixture

Pool: every prefix of 4 or more letters of each all-letter word in the product names, categories
and tags, folded (192 queries at `067e5b2`). A query hits when:

1. every product with a label word that starts with the prefix is listed first;
2. every product whose shown copy has a word starting with the prefix is listed;
3. no listed product lacks such a word (a plural or -ing/-ed ending allowed) in its shown copy,
   roadmap note or audience names.

Score: the percentage of hits, scale 100. 91 at `067e5b2` (17 misses, listed above).

Guards (score 0): fewer than 120 queries; "zzqxnosuch" finds anything; "azure" finds other than 2
products; "edmxtools", "selfhost", "drawio" or "leben in deutschland" stop listing their product
first; any prefix lists the whole catalogue or drops a product that carries it.

## Honest move

In `lib/product-search.ts`, count a label word that starts with the typed word in the ranking
(today only whole label words rank), and stop a joined match that only runs across a word gap
("for" + "Germany") from listing a product when the word typed is not a joined name. Keep
"edmxtools", "selfhost", "drawio" and the word-start rule. Cover it in
`tests/product-search.test.mjs`. Do not edit tags or copy to raise the count.

## How to score by hand

`sqlite3 -readonly ~/.hive/hive.sqlite "select scorer_cmd from evolution_fixtures where
name='behaviour-search-as-you-type'"`, then run it from the tree root with `sh -c`. It needs node
22.18 or newer (`/usr/local/bin/node`); the scorer falls back to it by itself.
