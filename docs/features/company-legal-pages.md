# Feature: Company terms and privacy pages that list every app

**ID:** TASK-272  
**Date:** 2026-12-14  
**Status:** In Development (legal words wait for the owner's reading)  
**Owner:** Lamplit Labs

## Overview

All Lamplit Labs apps are paid through one Stripe account, whose public name is
"Lamplit Labs" and whose website is https://www.lamplitlabs.com. Stripe has one
terms address and one privacy address for the whole account, so every app's
buyers see the same two links. Those two links lead to `/terms` (new) and
`/privacy` (widened). From either page a buyer reaches the terms, privacy
policy, refund policy and legal notice of the app they are buying.

## User Story

**As a** buyer who clicked "terms" or "privacy" on a Lamplit Labs payment page  
**I want to** find the app I am paying for and its own legal pages  
**So that** I know which terms, privacy policy and refund policy apply to my purchase

## Requirements

- `/terms` names the company (identity and address as published on
  https://eszett.lamplitlabs.com/imprint) and its contact address
  (`contactEmail`). It says that each app has its own terms, which apply when
  you use that app or buy from it. It then lists every catalogue product once,
  with links to the product's terms, privacy policy, refund policy and legal
  notice where they exist. If an app has no such page, the list says so.
  It ends with one short part on payments.
- `/privacy` keeps what it says about the website itself and adds the same
  list with each app's privacy policy.
- The links live in one place: `productLegal` in `lib/site-data.ts`, keyed by
  product slug. `components/legal/product-legal-list.tsx` renders both lists,
  so the two pages cannot disagree.
- Each product page (`/products/<slug>`) links that product's own legal pages
  under its closing button (`components/product/product-legal-links.tsx`), read
  from the same `productLegal` entry and with the same labels as the lists. A
  product with no legal pages of its own shows no links there.
- The footer links `/terms` and `/privacy`. The shorter product-page footer
  does too, and carries **Cookie settings**, which `/privacy` tells visitors to
  use.
- `app/sitemap.ts` lists both, and
  `tests/routes.test.mjs` treats `/terms` as an exported static route.
- Every outside link answered 200 on the day it was added. A link that does not
  answer 200 is left out, and the app is listed as having no page of its own.

## Acceptance Criteria

- [ ] `npm run check` passes
- [ ] The static export has `/terms`, and the sitemap and footer list `/terms` and `/privacy`
- [ ] A test holds that `/terms` and `/privacy` each name every catalogue product exactly once
- [ ] A test holds that each product page links exactly its own legal pages
- [ ] `/privacy` still says what the website itself collects

## Implementation Notes

- Links checked on 2026-12-14 (curl, and a headless browser for
  lebenindeutschland.org, which answers curl with Vercel's 429 challenge).
- tools.lamplitlabs.com shows a privacy notice at `/privacy-policy`, but GitHub
  Pages serves it through its 404 fallback (status 404), so it is not linked.
- lamplitlabs.com has no legal notice (Impressum) page of its own. Adding one is
  the owner's decision and is out of scope here.

## Rollback

Revert the commit. `/terms` disappears from the export, sitemap and footer, and
`/privacy` goes back to covering only the website.
