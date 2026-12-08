// Guards the homepage hero's photographs
// (docs/features/homepage-photo-hero.md): six people, each tied to one
// catalogue product, on a photograph that fills the screen.
//
// What these tests stop:
// - a story that names a product the catalogue no longer holds (the old "Our
//   story" drawing kept a "career" label long after the Career category left);
// - a story that turns into a testimonial (a quote, a figure) nobody can back,
//   or photographs of models passing for customers;
// - a story without its photograph, or a photograph too heavy for a first screen;
// - the story rotation losing its pause control or ignoring the visitor's
//   reduced-motion setting (WCAG 2.2.2 Pause, Stop, Hide);
// - counts under the hero being typed by hand.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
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
  assert.equal(heroStories.length, 6, "the hero tells six stories (six bars at its foot)");
  const slugs = heroStories.map((story) => story.slug);
  for (const slug of slugs) {
    assert.ok(bySlug.has(slug), `hero story names "${slug}", which is not a product in lib/site-data.ts`);
  }
  assert.equal(new Set(slugs).size, slugs.length, "two hero stories point at the same product");
  assert.equal(
    new Set(heroStories.map((story) => story.scene)).size,
    heroStories.length,
    "two hero stories show the same photograph",
  );
});

test("hero stories describe a situation, not a customer", () => {
  // Product areas that were removed, and the training-method words public copy
  // must not use (docs/memory/2026-09-11-public-copy-describes-outcomes-not-method.md).
  const banned = /career|resume|amistio|agent builder|distil|teacher|student/i;
  for (const story of heroStories) {
    for (const field of ["label", "who", "line", "picture"]) {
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
    assert.ok(story.label.length <= 18, `${story.slug}.label is ${story.label.length} characters; six labels share one row`);
  }
});

test("every hero story has its photograph, for a wide and for a narrow screen", () => {
  // The whole set is fetched one photograph at a time, but each one still
  // has to arrive on a phone connection before its story is over.
  const budget = { "": 160_000, "-phone": 80_000 };
  for (const story of heroStories) {
    for (const [suffix, bytes] of Object.entries(budget)) {
      const file = `public/people/hero-${story.scene}${suffix}.webp`;
      assert.ok(existsSync(resolve(root, file)), `${story.slug}: ${file} is missing`);
      const size = statSync(resolve(root, file)).size;
      assert.ok(size <= bytes, `${file} is ${size} bytes; the budget is ${bytes}`);
    }
    assert.match(story.focus, /^\d{1,3}% \d{1,3}%$/, `${story.slug}.focus must name the point of the photograph to keep in view, as "x% y%"`);
  }
  assert.match(component, /src=\{`\/people\/hero-\$\{story\.scene\}\.webp`\}/, "the photograph is found by the story's scene");
  assert.match(component, /srcSet=\{`\/people\/hero-\$\{story\.scene\}-phone\.webp`\}/, "a narrow screen gets the upright crop");
  assert.match(
    read("components/home/audience-section.tsx"),
    /The people in the photographs on this page are models, not customers\./,
    "the page must say that the people shown are models",
  );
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
  assert.match(component, /role="tablist"/, "the bars are a tab list");
  assert.match(component, /role="tabpanel"/, "the caption is the tab list's panel");
  assert.match(component, /data-held=\{paused \|\| hovered \|\| focused\}/, "pause, hover and focus must all hold the story");
  assert.match(css, /\[data-held="true"\] \.progress\s*\{\s*animation-play-state: paused;/, "a held story must stop the progress line that advances it");
  assert.match(component, /onAnimationEnd=\{\(\) => show\(\(active \+ 1\) % count\)\}/, "only the end of the progress line may advance the story");
  assert.match(css, /\[data-paused="true"\] \.progress\s*\{\s*animation: none;/, "a paused story must not move on when play is pressed half way");
  assert.doesNotMatch(component, /setInterval|setTimeout/, "no timer may advance the story behind the progress line's back");
  assert.match(component, /aria-live=\{paused \? "polite" : "off"\}/, "a rotating caption must not be announced on every turn");
  assert.ok(HERO_STORY_INTERVAL_MS >= 5000, "a story must stay long enough to be read");
});

test("reduced motion switches off the rotation and every animation", () => {
  const start = css.indexOf("@media (prefers-reduced-motion: reduce)");
  assert.ok(start >= 0, "the hero stylesheet needs a reduced-motion block");
  const block = css.slice(start);
  assert.match(block, /\.progress\s*\{\s*animation: none !important;/, "the progress line (which advances the story) must stop");
  assert.match(block, /\.pause\s*\{\s*display: none;/, "with nothing left to pause, the pause button goes");
  // Every class that animates above the block is switched off inside it.
  const animated = new Set(
    [...css.slice(0, start).matchAll(/^\.([A-Za-z]+)[^{]*\{[^}]*\banimation:(?!\s*none)/gm)].map((m) => m[1]),
  );
  assert.deepEqual([...animated].sort(), ["photo", "progress", "shown"], "expected the hero stylesheet's animated classes to be found");
  for (const name of animated) {
    assert.match(
      block,
      new RegExp(`\\.${name}\\b[^{]*\\{\\s*animation: none !important;`),
      `.${name} animates but is not switched off under reduced motion`,
    );
  }
});

test("the header's words keep a dark band behind them on every photograph", () => {
  // Measured on the built page on 2026-12-08: with a band sized in per cent of
  // the hero the navigation fell to 2.2:1 over the brightest photograph. The
  // header is 4rem tall at every width, so its band is measured in rem too.
  const band = css.match(/--header-shade:\s*linear-gradient\(([^;]*)\);/s);
  assert.ok(band, "the hero stylesheet must define --header-shade");
  assert.doesNotMatch(band[1], /%\s*[,)]|\d%/, "the header's band must not be sized in per cent of the hero");
  const stops = [...band[1].matchAll(/rgb\(18 14 10 \/ ([\d.]+)\)\s+(\S+?)[,\s)]/g)].map((m) => [Number(m[1]), m[2]]);
  assert.ok(stops.length >= 3, "the band needs a stop at the top, at the header's foot and where it ends");
  assert.ok(stops[0][0] >= 0.8, `the band starts at ${stops[0][0]}; under 0.8 the navigation fails 4.5:1 on a bright photograph`);
  assert.deepEqual(stops[1], [0.7, "4rem"], "the band must still be 0.7 dark at the header's foot (4rem)");
  const uses = css.match(/var\(--header-shade\)/g) ?? [];
  assert.equal(uses.length, 2, "both shades (photograph above the words, and behind them) must lay the header's band on top");
  const tokens = read("app/globals.css").match(/\.on-photo,\s*\.site-header:not\(\.site-header-scrolled\)\s*\{([^}]*)\}/);
  assert.ok(tokens, "the words on the photograph take their colours from .on-photo in app/globals.css");
  assert.match(tokens[1], /--foreground: 40 20% 98%;/, "the words on the photograph are near white in both themes");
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
  assert.ok(html.includes(first.picture), "the first photograph's description must be in the exported HTML");
  // One photograph in the page as it arrives; the others are fetched one at a
  // time while their neighbour is in front.
  const photos = new Set(html.match(/\/people\/hero-[a-z]+(?:-phone)?\.webp/g) ?? []);
  assert.deepEqual(
    [...photos].sort(),
    [`/people/hero-${first.scene}-phone.webp`, `/people/hero-${first.scene}.webp`],
    "only the first story's photograph may be in the exported HTML",
  );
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
  assert.equal(tabs.length, heroStories.length, "every story must have a bar in the exported HTML");
  assert.equal((html.match(/role="tab"[^>]*aria-selected="true"/g) ?? []).length, 1, "exactly one story is in front");
});
