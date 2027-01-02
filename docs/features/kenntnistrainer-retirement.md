# Feature: Kenntnistrainer Leaves the Catalogue

**ID:** FEAT-009
**Date:** 2027-01-02
**Status:** Proposed (branch for review)
**Owner:** Lamplit Labs
**Tier:** 1 - catalogue data, page metadata, one cover, one redirect, tests
**Request:** owner, TASK-523 (hub session `chat-20270102T055651-79e7ab`)

## Why

The owner decided on 2027-01-02 to shut Kenntnistrainer down.

| Date | What happens |
| --- | --- |
| 2027-01-02 | Decision; the product leaves lamplitlabs.com with this change |
| 2027-02-03 | Kenntnistrainer closes |
| 2027-04-30 | The domain kenntnistrainer.de expires |

After the domain expires someone else could own it, so lamplitlabs.com must not name the product or
link to its address.

## What a Visitor Sees

- The product is gone from the homepage list, the search, the "Doctors" audience, `/terms`,
  `/privacy`, the sitemap, the page description and the keywords.
- `/products/kenntnistrainer` answers with a permanent redirect to `/#products`, so old links and
  search results end on the products list. The redirect is in `vercel.json`: redirects in
  `next.config.js` do nothing with `output: "export"`.
- Searching "kenntnistrainer" or "kenntnistrainer.de" finds no product.
- Fachsprachprüfung (fachsprachtrainer.de) is a different product and stays as it is.

## Acceptance Criteria

- [ ] No file in `out/` is named after the product, and no exported page, script or sitemap names
  it (`tests/routes.test.mjs`).
- [ ] `vercel.json` redirects `/products/kenntnistrainer` to `/#products` (`tests/routes.test.mjs`).
- [ ] Its name and its address find no product (`tests/product-search.test.mjs`).

## Kept On Purpose

Older notes in `docs/memory/`, `docs/decisions/`, `docs/plans/` and `docs/features/` still name the
product: they record what was true on their date.

## Rollback Plan

Revert the commit. A browser that already followed the permanent redirect may keep it cached, so a
restored product page needs a check in a fresh browser profile.
