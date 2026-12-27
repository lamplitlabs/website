# ADR draft (not accepted): Link an in-development product's tracking page from its product page

**Date:** 2026-12-27  
**Status:** Draft for owner review - written as a plan document because agents may not edit `docs/decisions/`  
**Authors:** ripple-307 (job-20261227T052200Z-bd82b4)  
**Affects:** `app/products/[slug]/page.tsx`, `tests/site-data.test.mjs`

## Problem

Every In development product must set `trackingDoc` in `lib/site-data.ts`, but
no page may render it until an ADR in `docs/decisions/` mentions `trackingDoc`
(guard in `tests/site-data.test.mjs`). In the export built on 2026-12-27:

| Product page | `trackingDoc` | Linked from the page today |
| --- | --- | --- |
| `/products/light` (Forge) | `https://huggingface.co/lamplitlabs` | No, and the page does not link to `/ai` either |
| `/products/eszett` | `https://eszett.lamplitlabs.com` | Yes, as "Visit the website" (`websiteUrl` is the same address) |

So the decision changes one page today: Forge's. The homepage and `/ai` already
link to the same Hugging Face page, which lists two public models.
The page's stale-status note also tells visitors to "Check the tracking page
below", and for Forge there is no such link. That note is not shown today.

## Options Considered

### Option 1: Link it on the product page (recommended)
**Pros:** Forge visitors can reach the published models; the stale-status note becomes true.  
**Cons:** one more button on an in-development page, leading off the site.

### Option 2: Keep `trackingDoc` as test-only data
**Pros:** no change to the page.  
**Cons:** Forge's page stays without a way to see progress; the stale-status note needs new wording.

## Decision

None yet - the owner decides. To accept option 1, add
`docs/decisions/render-tracking-doc-in-ui.md` with this text:

> # Decision: Link an in-development product's tracking page
>
> **Status:** Accepted
>
> While a product is In development, its product page links to `trackingDoc`
> when that is an https URL and differs from `websiteUrl`. Repository paths are
> never rendered, and the link disappears when the product is Live.

## Tasks after acceptance

- [ ] Apply the patch below and run `npm run check`.
- [ ] Look at `/products/light` and `/products/eszett` in light and dark, at phone and desktop width.
- [ ] Remove the `trackingDoc` row from [`queue-rules.md`](../context/queue-rules.md) and tick question 8 in [`open-questions.md`](../context/open-questions.md).

## Trial result

The patch was applied to `334824b` without being committed, then reverted:

- The new export test fails without the link (`/products/light must link its tracking page`) and passes with it.
- `npm run check` then has one failure, the ADR guard. Accepting the ADR clears it.
- Nobody has looked at the button in a browser yet.

```diff
diff --git a/app/products/[slug]/page.tsx b/app/products/[slug]/page.tsx
index 6182dca..cfc6a2e 100644
--- a/app/products/[slug]/page.tsx
+++ b/app/products/[slug]/page.tsx
@@ -275,6 +275,23 @@ export default async function ProductPage({ params }: ProductPageProps) {
                   </OutboundLink>
                 </Button>
               )}
+              {isInDevelopment &&
+                product.trackingDoc?.startsWith("https://") &&
+                product.trackingDoc !== product.websiteUrl && (
+                  <Button size="lg" variant="outline" asChild>
+                    <OutboundLink
+                      href={product.trackingDoc}
+                      target="_blank"
+                      rel="noopener noreferrer"
+                      trackingTarget={product.slug}
+                      trackingContext="product_page_tracking_link"
+                      trackingUrl={product.trackingDoc}
+                    >
+                      See progress on {new URL(product.trackingDoc).hostname}
+                      <ArrowUpRight aria-hidden="true" className="ml-2 h-4 w-4" />
+                    </OutboundLink>
+                  </Button>
+                )}
               <Button size="lg" variant="outline" asChild>
                 <Link href="/">View all products</Link>
               </Button>
diff --git a/tests/site-data.test.mjs b/tests/site-data.test.mjs
index 4eddcfb..ac2bf15 100644
--- a/tests/site-data.test.mjs
+++ b/tests/site-data.test.mjs
@@ -742,3 +742,14 @@ test("productLegal has an entry for every product, with https links on the produ
   }
   assert.deepEqual(productLegalLinks("no-such-product"), {});
 });
+
+test("static export (out/) every In development product page links its https trackingDoc", skipWithoutOut, () => {
+  for (const product of products) {
+    if (product.status !== "In development" || !product.trackingDoc?.startsWith("https://")) continue;
+    const html = readFileSync(resolve(root, `out/products/${product.slug}.html`), "utf8");
+    assert.ok(
+      html.includes(`href="${product.trackingDoc}"`),
+      `/products/${product.slug} must link its tracking page ${product.trackingDoc}`,
+    );
+  }
+});
```

## Rollback Plan

**Trigger:** `npm run check` fails, or the owner withdraws the decision.  
**Reversal:** revert the commit that applied the patch; no data or dependency changes.  
**Recovery check:** `npm run check` passes.
