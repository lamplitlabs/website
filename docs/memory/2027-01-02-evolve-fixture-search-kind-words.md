# Evolve fixture: behaviour-search-kind-words

**Date:** 2027-01-02
**Area:** homepage search, `filterProductsByQuery` in `lib/product-search.ts`

## Why

At `cf8b549` every behaviour fixture scored 1.0 except two that broke when Kenntnistrainer was retired, so
none could tell a better site from the same one. Visitors name the kind of thing they want along with its
subject: "germany app", "software for developers", "greeting cards website". Every query word must match,
and most copy does not say "app" or "software", so most of these searches matched no product. The page
then said "No products match" and showed results for part of the query. Of 504 such searches, 80 matched
directly, 371 showed the right products under that line, and 53 showed others ("germany app" showed the
results for "app").

## What it scores

Percent of such searches that list at least one product and only products the bare subject lists. Subjects
are every category and tag in `lib/site-data.ts`, without those that hold a kind word themselves ("Developer
Tools"). Each is tried with app, apps, tool, tools, software, website, program, product and products, as
"SUBJECT KIND" and "KIND for SUBJECT". A new tag joins the pool by itself.

It prints 0 when an unknown word finds something in any of these forms, when "tools" or "app" lists every
product, or when "developer tools" stops finding Developer Tools.

`cf8b549` scores 16. Dropping the kind word when the full search finds nothing scores 100.

## Fixtures repaired after the retirement

- `behaviour-search-spelled-acronyms` scored 0 because its guard asked "medical" to find Kenntnistrainer.
  `-v2` asks for Fachsprachprüfung instead.
- `behaviour-search-punctuation-free-v3` scored 30 of 34 because its scale was a count of catalogue words.
  `-v4` prints a percentage, so adding or removing a product no longer moves it.

A fixture should print a percentage and name as few products as it can.
