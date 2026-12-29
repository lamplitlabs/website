// Draws the PNG that a shared product link shows, from that product's SVG cover
// (docs/features/page-share-previews.md). Run it after changing a cover:
//   PLAYWRIGHT_CORE=/path/to/node_modules/playwright-core node tools/render-share-images.mjs
// Playwright is not a dependency of the site; any installed copy with its
// Chromium works.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const covers = resolve(root, "public/covers");
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 600 } });
const sources = {};
for (const file of readdirSync(covers).filter((name) => name.endsWith(".svg")).sort()) {
  const svg = readFileSync(resolve(covers, file));
  await page.setContent(
    `<body style="margin:0"><img width="1200" height="600" src="data:image/svg+xml;base64,${svg.toString("base64")}">`,
  );
  await page.locator("img").evaluate((img) => img.decode());
  await page.screenshot({ path: resolve(covers, file.replace(/svg$/, "png")) });
  sources[file] = createHash("sha256").update(svg).digest("hex");
}
await browser.close();
writeFileSync(resolve(root, "tests/share-image-sources.json"), `${JSON.stringify(sources, null, 2)}\n`);
