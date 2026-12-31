// A 320px phone must not scroll sideways on a product page: the menu stacks the
// "In development" note over its button, and a long product name wraps inside
// the closing button instead of pushing it past the screen edge.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(
  new URL("../app/products/[slug]/page.tsx", import.meta.url),
  "utf8",
);

test("the menu's note and button stack below the sm breakpoint", () => {
  const nav = page.slice(page.indexOf("<SiteNav>"), page.indexOf("</SiteNav>"));
  assert.match(nav, /className="[^"]*flex flex-col [^"]*sm:flex-row/);
  const button = nav.slice(nav.indexOf("<OutboundLink"));
  assert.doesNotMatch(button, /whitespace-nowrap/);
});

test("the closing button lets a long product name wrap", () => {
  const end = page.indexOf('trackingContext="product_page_bottom_cta"');
  const button = page.slice(page.lastIndexOf("<Button", end), end);
  assert.match(button, /whitespace-normal/);
  assert.match(button, /h-auto/);
});
