# Evolve fixture: behaviour-404-recovers-names

**Date:** 2026-12-31
**Area:** 404 page, `findNearMiss` in `app/not-found.tsx`

## Why

At `b22939b` every enabled behaviour fixture scored 1.0, so none could tell a better site from the same
one. The 404 page was still a dead end for a visitor who typed a product's name when the name is not the
slug. Forge is the worst case: the rename kept `/products/light`, so `/forge` and `/products/forge`
offered nothing.

## What it scores

Percent of name addresses that lead to the right product page. The names are each product's display name
and the first label of its `url` host, when they differ from the slug and have 4 letters or more. Each is
tried under `/products/`, `/product/` and the site root. The pool is read from `lib/site-data.ts`, so a
new or renamed product joins it by itself.

It prints 0 when a guard gets a suggestion: unknown words, `/products/night`, `/products/flight`,
`/products/forget`, `/api`, `/blog`, `/docs/forge`, `/products/forge/extra`.

`b22939b` scores 20. Accepting whole names scores 100.

## Notes

- A product whose `url` host starts with a common word (4 letters or more) makes that word lead to it,
  as `/tools` now leads to Developer Tools. Look at this when a product is added.
- The scorer reads `findNearMiss` from a `lib/*.ts` that exports it, else from the page file, so moving
  the matcher keeps the score.
