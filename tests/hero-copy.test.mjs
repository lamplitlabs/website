// Guards the home hero paragraph (components/home/hero-section.tsx) against
// stale product claims. Each phrase the hero names must map to a product
// category or tag that exists in lib/site-data.ts, and phrases for products
// that were removed (e.g. "career resources" from the deleted Resume Builder /
// Career category, or the retired visual AI agent builder) must never
// come back, so a first-time visitor is not promised a product that does not
// exist.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = resolve(fileURLToPath(import.meta.url), "..", "..");
const hero = readFileSync(resolve(root, "components/home/hero-section.tsx"), "utf8");
const source = readFileSync(resolve(root, "lib/site-data.ts"), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { products, isProductLive } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

const heroText = hero.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").toLowerCase();
const live = new Set(
  products.filter(isProductLive).flatMap((p) => [p.category, ...(p.tags ?? [])]).map((s) => s.toLowerCase()),
);

const home = resolve(root, "out/index.html");

test("the homepage opens with search and live products before articles and About", { skip: !existsSync(home) }, () => {
  const html = readFileSync(home, "utf8");
  const main = html.match(/<main\b[^>]*>([\s\S]+?)<\/main>/)?.[1];
  assert.ok(main);
  assert.deepEqual([...main.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map((m) => m[1]),
    ["products", "engineering", "about", "contact"]);
  assert.match(main, /<h1\b[^>]*>[^]*?<\/h1>[^]*?id="product-search"[^]*?<h3\b/);
  assert.doesNotMatch(main, /\/people\/|Pause stories|product-tag|in-development-whats-next/);
  assert.match(main, /<button\b[^>]*aria-label="Explore the Lamplit workbench for surprises"/);
  assert.ok(existsSync(resolve(root, "out/workbench.svg")), "the desk illustration must be exported");
  assert.doesNotMatch(main, /Merry Christmas|Happy New Year|Happy Halloween|Happy Valentine/, "never bake the build machine's holiday into the static HTML");
  const catalogue = main.slice(0, main.indexOf('id="engineering"'));
  const names = [...catalogue.matchAll(/<h3\b[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1]);
  assert.deepEqual(names.slice(0, 3), ["Leben in Deutschland", "Fachsprachprüfung", "Hive"]);
  const liveCount = products.filter(isProductLive).length;
  assert.deepEqual(names.slice(0, liveCount).sort(), products.filter(isProductLive).map((p) => p.name).sort());
  for (const id of ["who-we-build-for", "our-story", "journey", "ai"]) {
    assert.ok(main.includes(`id="${id}"`), `missing legacy anchor #${id}`);
  }
});

// hero phrase -> catalog category/tag that backs it
const claims = {
  "german exam prep": "education",
  "tools for developers": "developer tools",
  "coding assistants": "coding assistant",
  "azure diagrams": "azure",
};

// "amistio" left this list on 2026-12-14: Amistio is a product again (animated
// cards and invitations, docs/features/amistio-product-entry.md); the agent
// builder it used to be stays retired.
const stale = ["career", "resume", "agent builder"];

test("hero paragraph mentions each claimed product area and each maps to a live category or tag", () => {
  for (const [phrase, backing] of Object.entries(claims)) {
    assert.ok(heroText.includes(phrase), `hero copy no longer says "${phrase}" - update the claims map`);
    assert.ok(live.has(backing), `"${phrase}" is backed by "${backing}" which is not a live category/tag`);
  }
});

test("hero paragraph does not name removed product areas", () => {
  for (const word of stale) {
    assert.ok(!heroText.includes(word), `hero copy still names removed product area "${word}"`);
    assert.ok(!live.has(word), `"${word}" unexpectedly reappeared as a live category/tag - update this test`);
  }
});
