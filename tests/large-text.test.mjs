// A visitor who enlarges the browser's text must not have to scroll sideways:
// the menu wraps onto more lines, and an article's text drops under its picture
// when the two no longer fit side by side.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("the page menu wraps and its bar grows with it", () => {
  for (const page of [
    "app/ai/page.tsx",
    "app/privacy/page.tsx",
    "app/terms/page.tsx",
    "app/error.tsx",
    "app/not-found.tsx",
  ]) {
    const source = read(page);
    const menu = source.slice(source.indexOf("<SiteNav>"), source.indexOf("</SiteNav>"));
    assert.match(menu, /<ul className="[^"]*flex-wrap/, page);
  }
  assert.match(read("components/site-nav.tsx"), /min-h-14/);
});

test("an article row wraps instead of keeping a fixed picture column", () => {
  const notes = read("components/home/engineering-notes-section.tsx");
  assert.match(notes, /group flex flex-wrap/);
  assert.doesNotMatch(notes, /grid-cols-\[/);
});
