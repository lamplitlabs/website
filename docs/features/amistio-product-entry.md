# Feature: Amistio Product Entry, Cover, Audience and Journey Milestone

**ID:** FEAT-007
**Date:** 2026-12-14
**Status:** Proposed (branch for review)
**Owner:** Lamplit Labs
**Tier:** 1 - catalog data, one static cover, one audience card with its photograph, one homepage milestone
**Task:** owner's request of 2026-12-14 ("Add Amistio to lamplitlabs.com (product, cover, audience, README, journey)"), done the way Eszett was added (`TASK-046`, [its spec](eszett-product-entry.md))
**Worker starting commit:** `770b6768608618c2a30ec92cc7790fc74a6661ad`
**Job:** `job-20261214T054520Z-5d9382`

## Who It Serves

People who want to mark a day for someone they love: a birthday, an anniversary, Christmas, a
festival, a wedding. Amistio, live at <https://www.amistio.com> since 2026-11-27, makes an
animated card or invitation in a few steps and sends it as one private link. Lamplit Labs'
payment page for Amistio names Lamplit Labs and links to www.lamplitlabs.com, so a buyer who
follows it must find Amistio there, described as what it is today.

## What Changed Since the Retirement

Amistio was retired from this site on 2026-10-31 ([the ADR](../decisions/2026-10-31-retire-amistio-from-website.md))
when it was a visual AI agent builder. On 2026-11-27 the agent builder was retired for good and
`amistio.com` became a consumer product for animated cards and invitations. The ADR's reason, "a
product that no longer exists", no longer holds for the name: the agent builder stays retired,
and Amistio comes back as the product it is now. The one place on the site that still described
the agent builder, the journey milestone "Amistio MVP launches", is corrected.

## Scope

1. **Catalog entry** in [`lib/site-data.ts`](../../lib/site-data.ts): slug `amistio`, placed
   after `hive` (the last featured entry), status `Live` since `2026-11`, `lastUpdated`
   `2026-12-14`, `featured: true`, `url: "https://www.amistio.com"`. The copy is written from the
   live site's own title and description and the facts the owner gave (occasions, invitations,
   39 looks, 33 languages on 54 addresses, no account to open a card, PIN lock, no card page
   indexed or tracked, records and photos kept in Germany).
2. **New category `Celebrations`.** The four categories (`AI`, `Education`, `Developer Tools`,
   `Azure`) all describe tools for work or study, and none fits greeting cards. `Celebrations`
   becomes the fifth tab of the product grid (it reads `productCategories`).
3. **Cover** at [`public/covers/amistio.svg`](../../public/covers/amistio.svg): 800×400, the
   site's first look (a starlit night sky with the gold accent `#f3c969`) and Amistio's own mark
   (a green `#38D89F` rounded square with two dark strokes), with the name and
   "animated cards and invitations · amistio.com". Mark and caption sit between rows 104 and 290.
4. **Audience** in [`lib/audiences.ts`](../../lib/audiences.ts): a fifth card, *Friends and
   family* ("Send someone you love an animated card or an invitation they open on their phone."),
   with the photograph `public/people/card-friends.webp`. None of the four groups (Doctors,
   Future citizens, German learners, Engineering teams) fits. The grid in
   `components/home/audience-section.module.css` lays five cards out as one row from 1280 px,
   two per row from 640 px with the fifth card across the row, and one column on a phone.
5. **Journey milestone** in
   [`components/home/journey-section.tsx`](../../components/home/journey-section.tsx): "Amistio
   MVP launches - Our visual AI agent builder goes live ..." becomes *Amistio: cards and
   invitations* (2026), moved after Eszett, where November 2026 belongs. Its one line on the past
   says it began as an agent builder and became cards and invitations in November 2026.
6. **Site-wide product list** in [`app/layout.tsx`](../../app/layout.tsx): the description, the
   keywords and the Open Graph and Twitter descriptions name Amistio, as they name Eszett and Hive.
7. **Docs that mirror the catalog:** a row in [`README.md`](../../README.md) with one status
   marker, and [`docs/context/product.md`](../context/product.md).
8. **Tests:** `tests/hero-copy.test.mjs` no longer lists "amistio" as a stale word (it keeps
   "agent builder"), and neither do the banned-word lists of `tests/audiences.test.mjs` and
   `tests/hero-stories.test.mjs`; `tests/audiences.test.mjs` holds the section to five cards; new
   tests check the entry and the exported page.

## The Photograph

From Burst (Shopify's free stock library), like the other cards, read on 2026-12-14:

| File (`public/people/`) | Shows | Burst page | Photographer | Licence |
|---|---|---|---|---|
| `card-friends` | Friends and family | `couple-on-a-park-bench-and-look-at-a-cell-phone` | Avelino Calvar Martinez | Burst |

Cut from the 5472×3648 original with `cwebp -crop 750 648 2400 3000 -resize 800 1000 -q 72`
(75 kB, the budget is 100 kB): the two faces in the upper half, the phone between them, the
bench under the card's words. The row is also added to the photograph table in
[`homepage-photo-hero.md`](homepage-photo-hero.md).

## What the Copy Leaves Out

- **No price.** Making and sending cards is free today, and selling packs of cards is built but
  switched off; the copy names neither, so it cannot go stale when packs switch on.
- **No app.** An iPhone app is built but is not in the App Store. The entry keeps the JSON-LD
  default `operatingSystem` "Web", because amistio.com is a web product.
- **No agent builder** and no "AI" in the copy, so a search for "ai" or "artificial
  intelligence" does not list a card product.
- The words "true" and "queue" stay out of the searchable copy (`tests/product-search.test.mjs`).

## Out of Scope

- The ADR that retired Amistio stays as it was (`docs/decisions/` is the owner's); this spec
  records why the name returns.
- No `schema` block (open question 2, SEO).
- The hero paragraph and the hero stories stay as they are: the owner asked for the product,
  the cover, the audience, the README and the journey.
- Company terms and privacy pages listing every app: the follow-up task, which reads Amistio's
  links from this catalogue entry.

## Acceptance Criteria

- [ ] `npm run check` passes.
- [ ] The static export has `/products/amistio`, headed "Amistio", and it links
      `https://www.amistio.com`.
- [ ] The homepage product grid shows Amistio, featured, with status Live and its cover, under
      a `Celebrations` tab; the README product table has its row with one `**Live**` marker.
- [ ] Every catalogue product belongs to exactly one audience, Amistio to *Friends and family*.
- [ ] No exported page says Amistio is an AI agent builder, and none states a price or an app
      for it.
- [ ] Before and after pictures of the homepage's products and audience sections, and an after
      picture of `/products/amistio`, at 1440 and 390 wide.

## Rollback Plan

Revert the commit. The entry, the category, the cover, the photograph, the audience card, the
README row and the milestone are additions or one-line changes that nothing else depends on.
Reverting brings back the old "Amistio MVP launches" milestone; to keep only that fix, keep the
`journey-section.tsx` hunk.

## Related

- [Eszett product entry](eszett-product-entry.md), [Hive product entry](hive-product-entry.md)
- [Adding a product touches more than the catalog](../memory/2026-11-27-product-addition-checklist.md)
- [Homepage photo hero and audience cards](homepage-photo-hero.md)
