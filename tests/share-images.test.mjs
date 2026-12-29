// A shared product link needs a raster image: social and chat apps do not draw
// an SVG og:image. How it fails: a page names a cover SVG again, a product has
// no PNG, or a cover changed and its PNG was not redrawn.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const read = (file) => readFileSync(resolve(root, file));
const sources = JSON.parse(read("tests/share-image-sources.json"));
const covers = readdirSync(resolve(root, "public/covers")).filter((name) => name.endsWith(".svg"));

test("every product cover has a 1200x600 PNG drawn from its current SVG", () => {
  assert.ok(covers.length > 0);
  for (const file of covers) {
    const hash = createHash("sha256").update(read(`public/covers/${file}`)).digest("hex");
    assert.equal(sources[file], hash, `${file} changed: run tools/render-share-images.mjs`);
    const png = read(`public/covers/${file.replace(/svg$/, "png")}`);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 600], file);
  }
});

test("every exported product page shares a PNG", { skip: !existsSync(resolve(root, "out")) }, () => {
  const pages = readdirSync(resolve(root, "out/products")).filter((name) => name.endsWith(".html"));
  assert.ok(pages.length > 0);
  for (const page of pages) {
    const html = read(`out/products/${page}`).toString();
    for (const name of ["og:image", "twitter:image"]) {
      const url = html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]+)"`))?.[1];
      assert.match(url ?? "", /^https:\/\/www\.lamplitlabs\.com\/covers\/[a-z-]+\.png$/, `${page}: ${name}`);
      assert.ok(existsSync(resolve(root, "out", new URL(url).pathname.slice(1))), `${page}: ${url} is not exported`);
    }
  }
});
