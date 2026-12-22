// Guards "Who we build for" on the homepage
// (docs/features/homepage-photo-hero.md): one photo card per group of people,
// with the catalogue products built for that group.
//
// What these tests stop:
// - a card that links to a product the catalogue no longer holds;
// - a new product that belongs to no card, or to two;
// - a card without its photograph or without words for it;
// - product names and status typed onto a card by hand.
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

const { audiences, AUDIENCE_PRODUCTS_SHOWN, withAudienceNames } = await load("lib/audiences.ts");
const { products } = await load("lib/site-data.ts");
const bySlug = new Map(products.map((product) => [product.slug, product]));

const section = read("components/home/audience-section.tsx");

test("every catalogue product belongs to exactly one audience", () => {
  const listed = audiences.flatMap((audience) => audience.slugs);
  for (const slug of listed) {
    assert.ok(bySlug.has(slug), `an audience names "${slug}", which is not a product in lib/site-data.ts`);
  }
  assert.equal(new Set(listed).size, listed.length, "a product is listed under two audiences");
  for (const product of products) {
    assert.ok(
      listed.includes(product.slug),
      `"${product.slug}" belongs to no audience in lib/audiences.ts; add it to the group it is built for`,
    );
  }
  for (const audience of audiences) {
    assert.ok(audience.slugs.length > 0, `${audience.key} has no product`);
  }
});

test("withAudienceNames gives every product, unchanged and in order, exactly one audience name", () => {
  const enriched = withAudienceNames(products);
  assert.equal(enriched.length, products.length);
  enriched.forEach((product, i) => {
    const { audiences: names, ...rest } = product;
    assert.deepEqual(rest, products[i], `${product.slug}: the product's own fields must not change`);
    assert.equal(names.length, 1, `${product.slug} must carry exactly one audience name`);
    const owner = audiences.find((audience) => audience.slugs.includes(product.slug));
    assert.equal(names[0], owner.name, `${product.slug}: the name of the card that links to it`);
  });
});

test("every audience has a photograph and the words for it", () => {
  assert.equal(audiences.length, 5, "the section holds five cards (Amistio's friends and family joined the four on 2026-12-14)");
  assert.equal(new Set(audiences.map((audience) => audience.key)).size, audiences.length, "two audiences share a key");
  // Product areas that were removed, and the training-method words public copy
  // must not use (docs/memory/2026-09-11-public-copy-describes-outcomes-not-method.md).
  const banned = /career|resume|agent builder|distil|teacher|student/i;
  for (const audience of audiences) {
    const file = `public/people/card-${audience.key}.webp`;
    assert.ok(existsSync(resolve(root, file)), `${file} is missing`);
    const size = statSync(resolve(root, file)).size;
    assert.ok(size <= 100_000, `${file} is ${size} bytes; a card photograph stays under 100 kB`);
    for (const field of ["name", "line", "picture"]) {
      const text = audience[field];
      assert.ok(text && text.trim() === text, `${audience.key}.${field} must be non-empty, trimmed text`);
      assert.doesNotMatch(text, banned, `${audience.key}.${field} uses a retired or method word: ${text}`);
      assert.doesNotMatch(text, /["“”„«»]/, `${audience.key}.${field} reads as a quotation: ${text}`);
    }
    assert.doesNotMatch(audience.line, /\d/, `${audience.key}.line states a figure; figures belong to the catalogue entry`);
    assert.match(audience.line, /\.$/, `${audience.key}.line is a sentence and ends with a full stop`);
    assert.ok(audience.line.length <= 100, `${audience.key}.line is ${audience.line.length} characters; the card holds three lines`);
    assert.match(audience.picture, /\.$/, `${audience.key}.picture is a sentence and ends with a full stop`);
    for (const slug of audience.slugs) {
      const name = bySlug.get(slug).name;
      assert.ok(
        !`${audience.name} ${audience.line}`.includes(name),
        `${audience.key}: the product name "${name}" is typed onto the card; it is printed from the catalogue`,
      );
    }
  }
});

test("the cards take product names and status from the catalogue", () => {
  assert.match(section, /getProductBySlug\(slug\)/, "audiences must be joined to the catalogue by slug");
  assert.match(section, /\{product\.name\}/, "a card must print the catalogue's product name");
  assert.match(section, /isProductLive\(product\)/, "a card must read the product's status from the catalogue");
  assert.match(section, /href=\{`\/products\/\$\{product\.slug\}`\}/, "a card must link to the product's page");
  assert.match(section, /src=\{`\/people\/card-\$\{audience\.key\}\.webp`\}/, "the photograph is found by the audience's key");
  assert.match(section, /alt=\{audience\.picture\}/, "the photograph must carry its text alternative");
  assert.match(section, /loading="lazy"/, "photographs below the first screen must not hold up the page");
  assert.match(section, /width=\{800\}\s+height=\{1000\}/, "the photograph's size must be stated, so the page does not jump");
});

const out = resolve(root, "out", "index.html");
const skipWithoutOut = { skip: !existsSync(out) && "run `npm run build` first" };

test("static export (out/) shows five audience cards with links to their products", skipWithoutOut, () => {
  const html = readFileSync(out, "utf8");
  const start = html.indexOf('<section id="who-we-build-for"');
  assert.ok(start >= 0, "the homepage must hold the #who-we-build-for section");
  const block = html.slice(start, html.indexOf("</section>", start));
  for (const audience of audiences) {
    assert.ok(block.includes(`/people/card-${audience.key}.webp`), `${audience.key}: the photograph is not in the exported HTML`);
    assert.ok(block.includes(`alt="${audience.picture}"`), `${audience.key}: the photograph has no text alternative in the exported HTML`);
    assert.ok(block.includes(audience.line), `${audience.key}: the sentence is not in the exported HTML`);
    const shown = audience.slugs.slice(0, AUDIENCE_PRODUCTS_SHOWN);
    for (const slug of shown) {
      assert.ok(block.includes(`href="/products/${slug}"`), `${audience.key}: no link to /products/${slug}`);
      assert.ok(block.includes(bySlug.get(slug).name), `${audience.key}: the name of ${slug} is not printed`);
    }
    const more = audience.slugs.length - shown.length;
    if (more > 0) {
      assert.ok(block.includes(`+<!-- -->${more}<!-- --> more`) || block.includes(`+${more} more`), `${audience.key}: the card must say that ${more} more products exist`);
    }
  }
  assert.ok(
    block.includes("The people in the photographs on this page are models, not customers."),
    "the page must say that the people shown are models",
  );
});
