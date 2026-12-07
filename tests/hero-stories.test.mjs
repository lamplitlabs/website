// Guards the homepage hero's "lamplit windows"
// (docs/features/homepage-lamplit-windows-hero.md): six people at lit windows,
// each tied to one catalogue product.
//
// What these tests stop:
// - a story that names a product the catalogue no longer holds (the old "Our
//   story" drawing kept a "career" label long after the Career category left);
// - a story that turns into a testimonial (a quote, a figure) nobody can back;
// - the story rotation losing its pause control or ignoring the visitor's
//   reduced-motion setting (WCAG 2.2.2 Pause, Stop, Hide);
// - counts under the hero being typed by hand.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = resolve(fileURLToPath(import.meta.url), "..", "..");
const read = (file) => readFileSync(resolve(root, file), "utf8");

async function load(file) {
  const { outputText } = ts.transpileModule(read(file), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
}

const { heroStories, HERO_STORY_INTERVAL_MS } = await load("lib/hero-stories.ts");
const { products } = await load("lib/site-data.ts");
const bySlug = new Map(products.map((product) => [product.slug, product]));

const component = read("components/home/hero-stories.tsx");
const css = read("components/home/hero-stories.module.css");
const hero = read("components/home/hero-section.tsx");

test("every hero story belongs to one catalogue product, and no product is told twice", () => {
  assert.equal(heroStories.length, 6, "the wall has six windows (two rows of three)");
  const slugs = heroStories.map((story) => story.slug);
  for (const slug of slugs) {
    assert.ok(bySlug.has(slug), `hero story names "${slug}", which is not a product in lib/site-data.ts`);
  }
  assert.equal(new Set(slugs).size, slugs.length, "two hero stories point at the same product");
  assert.equal(
    new Set(heroStories.map((story) => story.scene)).size,
    heroStories.length,
    "two hero stories show the same drawing",
  );
});

test("hero stories describe a situation, not a customer", () => {
  // Product areas that were removed, and the training-method words public copy
  // must not use (docs/memory/2026-09-11-public-copy-describes-outcomes-not-method.md).
  const banned = /career|resume|amistio|agent builder|distil|teacher|student/i;
  for (const story of heroStories) {
    for (const field of ["who", "line", "picture"]) {
      const text = story[field];
      assert.ok(text && text.trim() === text, `${story.slug}.${field} must be non-empty, trimmed text`);
      assert.doesNotMatch(text, banned, `${story.slug}.${field} uses a retired or method word: ${text}`);
      assert.doesNotMatch(text, /["“”„«»]/, `${story.slug}.${field} reads as a quotation: ${text}`);
    }
    assert.doesNotMatch(
      `${story.who} ${story.line}`,
      /\d/,
      `${story.slug} states a figure; figures belong to the catalogue entry`,
    );
    assert.match(story.line, /^[a-z].*\.$/, `${story.slug}.line continues the "who" as one sentence and ends with a full stop`);
    assert.ok(story.line.length <= 130, `${story.slug}.line is ${story.line.length} characters; the caption holds three lines`);
  }
});

test("the story takes its product name and status from the catalogue", () => {
  assert.match(component, /getProductBySlug\(story\.slug\)/, "stories must be joined to the catalogue by slug");
  assert.match(component, /\{story\.product\.name\}/, "the caption must print the catalogue's product name");
  assert.match(component, /isProductLive\(story\.product\)/, "the caption must read the product's status from the catalogue");
  assert.match(component, /href=\{`\/products\/\$\{story\.slug\}`\}/, "the caption must link to the product's page");
  for (const story of heroStories) {
    const name = bySlug.get(story.slug).name;
    assert.ok(
      !`${story.who} ${story.line}`.includes(name),
      `${story.slug}: the product name "${name}" is typed into the story; it is printed from the catalogue`,
    );
  }
});

test("the story rotation can be paused and stops for keyboard and pointer", () => {
  assert.match(component, /"Play stories" : "Pause stories"/, "the rotation needs a named pause/play button");
  assert.match(component, /role="tablist"/, "the windows are a tab list");
  assert.match(component, /role="tabpanel"/, "the caption is the tab list's panel");
  assert.match(component, /data-held=\{paused \|\| hovered \|\| focused\}/, "pause, hover and focus must all hold the story");
  assert.match(css, /\[data-held="true"\] \.progress\s*\{\s*animation-play-state: paused;/, "a held story must stop the progress line that advances it");
  assert.match(component, /onAnimationEnd=\{\(\) => setActive\(/, "only the end of the progress line may advance the story");
  assert.doesNotMatch(component, /setInterval|setTimeout/, "no timer may advance the story behind the progress line's back");
  assert.match(component, /aria-live=\{paused \? "polite" : "off"\}/, "a rotating caption must not be announced on every turn");
  assert.ok(HERO_STORY_INTERVAL_MS >= 5000, "a story must stay long enough to be read");
});

test("reduced motion switches off the rotation and every looping animation", () => {
  const start = css.indexOf("@media (prefers-reduced-motion: reduce)");
  assert.ok(start >= 0, "the hero stylesheet needs a reduced-motion block");
  const block = css.slice(start);
  assert.match(block, /:global\(\.hw-move\)[^{]*\{\s*animation: none !important;/s, "movement inside the windows must stop");
  assert.match(block, /\.progress\s*\{\s*animation: none !important;/, "the progress line (which advances the story) must stop");
  // Every animation in the stylesheet is either one of the three named in the
  // block or carried by an element with the global "hw-move" class.
  const drawings = read("components/home/hero-windows.tsx");
  const animated = [...css.slice(0, start).matchAll(/^\.([A-Za-z]+)\s*\{[^}]*\banimation:/gm)].map((m) => m[1]);
  assert.ok(animated.length >= 8, "expected the hero stylesheet's animation classes to be found");
  for (const name of animated) {
    const namedInBlock = new RegExp(`\\.${name}\\b`).test(block);
    const carriedByMove = new RegExp(`move\\(styles\\.${name}\\)`).test(drawings);
    assert.ok(namedInBlock || carriedByMove, `.${name} animates but is not switched off under reduced motion`);
    if (carriedByMove) {
      assert.doesNotMatch(
        drawings,
        new RegExp(`className=\\{styles\\.${name}\\}`),
        `.${name} is used without move(), so reduced motion would not stop it`,
      );
    }
  }
});

test("the facts under the hero are counted from the catalogue", () => {
  assert.match(hero, /String\(products\.length\)/, "the product count must come from lib/site-data.ts");
  assert.match(hero, /String\(products\.filter\(isProductLive\)\.length\)/, "the live count must come from lib/site-data.ts");
  const since = hero.match(/value: "(\d{4})", label: "building since"/)?.[1];
  const founded = read("app/layout.tsx").match(/foundingDate: "(\d{4})"/)?.[1];
  assert.ok(since && founded, "expected a founding year in the hero and in the Organization JSON-LD");
  assert.equal(since, founded, "the hero's founding year must match the Organization JSON-LD in app/layout.tsx");
});

const out = resolve(root, "out", "index.html");
const skipWithoutOut = { skip: !existsSync(out) && "run `npm run build` first" };

test("static export (out/) hero shows the first story without JavaScript", skipWithoutOut, () => {
  const html = readFileSync(out, "utf8");
  const [first] = heroStories;
  const product = bySlug.get(first.slug);
  assert.ok(html.includes(first.who), "the first story's person must be in the exported HTML");
  assert.ok(html.includes(first.line), "the first story's sentence must be in the exported HTML");
  assert.ok(html.includes(first.picture), "the first drawing's text alternative must be in the exported HTML");
  const panel = html.slice(html.indexOf('role="tabpanel"'));
  const link = panel.match(/<a[^>]*href="([^"]*)"[^>]*>([^<]*)<\/a>/);
  assert.ok(link, "the caption must link to a product");
  assert.equal(link[1], `/products/${first.slug}`, "the caption must link to the first story's product page");
  assert.equal(link[2], product.name, "the caption must print the catalogue's product name");
  assert.match(
    panel.slice(0, panel.indexOf("</p></div>")),
    product.status === "Live" ? /live now/ : /in development/,
    "the caption must state the product's catalogue status",
  );
  // Every story is in the page, in one place, and only the one in front shows:
  // the caption is then as tall as the longest story and nothing moves when
  // the story changes.
  for (const story of heroStories) {
    assert.ok(html.includes(story.line), `${story.slug}: the story's sentence must be in the exported HTML`);
  }
  const hidden = panel.slice(0, panel.indexOf("</div></div>")).match(/<div aria-hidden="true"/g) ?? [];
  assert.equal(hidden.length, heroStories.length - 1, "every story but the first must be hidden from screen readers");
  assert.match(css, /\.panelBody\s*\{[^}]*visibility: hidden;/, "a story that is not in front must be invisible and out of the keyboard's reach");
  assert.match(css, /\.shown\s*\{[^}]*visibility: visible;/, "the story in front must be visible");
  assert.match(css, /\.panelBody\s*\{[^}]*grid-area: 1 \/ 1;/, "the stories must share one place, so the caption keeps its height");
  const tabs = html.match(/role="tab"/g) ?? [];
  assert.equal(tabs.length, heroStories.length, "every story must have a window in the exported HTML");
  assert.equal((html.match(/role="tab"[^>]*aria-selected="true"/g) ?? []).length, 1, "exactly one window is in front");
});
