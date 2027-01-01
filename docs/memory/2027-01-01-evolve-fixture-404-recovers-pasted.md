# Evolve fixture: behaviour-404-recovers-pasted

**Date:** 2027-01-01
**Area:** 404 page, `findNearMiss` in `app/not-found.tsx`

## Why

At `3da1406` every enabled behaviour fixture scored 1.0, so none could tell a better site from the same
one. A link copied with the full stop, bracket or quote after it still answers 404 on the live site
(`/products/light.`, `/privacy,`, `/ai)`, checked on 2027-01-01), and for short page names the 404 page
offered nothing. Long names were already covered, because one extra character is within their typo limit.

## What it scores

Percent of such addresses that lead to the right page. The pages are every product in `lib/site-data.ts`,
every `app/<folder>/page.tsx` and the homepage sections in `navLinks`. Each is tried with eight endings:
`.`, `,`, `)`, `).`, `%22`, `%E2%80%9D`, `%20` and `.html`. A new product or page joins the pool by itself.

It prints 0 when a guard gets a suggestion: unknown words, `/products/night`, `/products/forget`, `/api`,
`/blog`, `/docs/forge` and `/products/light/extra`, bare or with any ending, and every real product page.

`3da1406` scores 51. Dropping the ending before matching scores 100.

## Notes

- `usePathname()` returns the path percent-escaped, so a pasted quote arrives as `%22` or `%E2%80%9D`.
- The scorer reads `findNearMiss` from a `lib/*.ts` that exports it, else from the page file, so moving
  the matcher keeps the score.
