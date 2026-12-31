// What a keyboard, screen reader or large-text visitor needs and a source edit
// can quietly undo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("the cookie banner reserves its height so focus is never left underneath it", () => {
  const banner = read("components/cookie-consent.tsx");
  assert.match(banner, /scrollPaddingBottom = height/);
  assert.match(banner, /paddingBottom = ""/);
});

test("footer column titles do not skip heading levels", () => {
  assert.doesNotMatch(read("components/home/footer.tsx"), /<h[3-6]/);
});
