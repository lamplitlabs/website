// Audience names remain search terms on the products-first homepage.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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

const { audiences, withAudienceNames } = await load("lib/audiences.ts");
const { filterProductsByQuery } = await load("lib/product-search.ts");
const { products } = await load("lib/site-data.ts");
const catalogueSlugs = new Set(products.map((product) => product.slug));

test("every catalogue product belongs to exactly one audience", () => {
  const listed = audiences.flatMap((audience) => audience.slugs);
  for (const slug of listed) {
    assert.ok(catalogueSlugs.has(slug), `an audience names "${slug}", which is not a product in lib/site-data.ts`);
  }
  assert.equal(new Set(listed).size, listed.length, "a product is listed under two audiences");
  for (const product of products) {
    assert.ok(
      listed.includes(product.slug),
      `"${product.slug}" belongs to no audience in lib/audiences.ts; add it to the group it is built for`,
    );
  }
  for (const audience of audiences) {
    assert.ok(audience.slugs.length > 0, `${audience.name} has no product`);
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
    assert.equal(names[0], owner.name, `${product.slug}: wrong audience name`);
  });
});

test("each audience name finds exactly its products in the homepage search", () => {
  const enriched = withAudienceNames(products);
  for (const { name, slugs } of audiences) {
    assert.ok(name && name.trim() === name, "an audience name must be non-empty, trimmed text");
    const results = filterProductsByQuery(enriched, name.toLowerCase());
    assert.deepEqual(new Set(results.map((product) => product.slug)), new Set(slugs), name);
  }
});
