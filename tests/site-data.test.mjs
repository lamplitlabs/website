// Unit test for the status helpers in lib/site-data.ts (no extra dependencies).
// The TypeScript source is transpiled with the project's own `typescript`
// devDependency and imported, so the real isProductLive/isProductInDevelopment
// implementations run against the real product catalog. Guards against a
// future edit that changes a product's literal `status` string (or the helper
// comparisons) so the two drift apart.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = resolve(fileURLToPath(import.meta.url), "..", "..");
const source = readFileSync(resolve(root, "lib/site-data.ts"), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const siteData = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);
const { products, isProductLive, isProductInDevelopment, productCreativeWorkStatus, isProductStatusStale, staleInDevelopmentMonths } = siteData;

const literalStatuses = [...source.matchAll(/^\s*status:\s*"([^"]+)"/gm)].map((m) => m[1]);

test("status helpers are exported and the catalog has products", () => {
  assert.equal(typeof isProductLive, "function");
  assert.equal(typeof isProductInDevelopment, "function");
  assert.ok(Array.isArray(products) && products.length > 0);
});

test("isProductLive/isProductInDevelopment agree with each product's literal status", () => {
  for (const product of products) {
    const live = isProductLive(product);
    const inDev = isProductInDevelopment(product);
    assert.ok(!(live && inDev), `${product.slug}: cannot be both Live and In development`);
    if (product.status === undefined) {
      assert.equal(live, false, `${product.slug}: no status must not be Live`);
      assert.equal(inDev, false, `${product.slug}: no status must not be In development`);
    } else {
      assert.equal(live, product.status === "Live", `${product.slug}: isProductLive vs status "${product.status}"`);
      assert.equal(
        inDev,
        product.status === "In development",
        `${product.slug}: isProductInDevelopment vs status "${product.status}"`,
      );
      assert.ok(live || inDev, `${product.slug}: status "${product.status}" is recognised by neither helper`);
    }
  }
});

test("creativeWorkStatus is derived from status, never hand-set in the catalog", () => {
  assert.equal(typeof productCreativeWorkStatus, "function");
  // The literal field must not come back: JSON-LD derives it from `status`.
  assert.equal(source.includes("creativeWorkStatus:"), false, "lib/site-data.ts must not hand-set creativeWorkStatus");
  assert.equal(productCreativeWorkStatus({ status: "Live" }), "Published");
  assert.equal(productCreativeWorkStatus({ status: "In development" }), "In development");
  let checked = 0;
  for (const product of products) {
    if (product.schema === undefined) continue;
    checked += 1;
    const cws = productCreativeWorkStatus(product);
    if (isProductInDevelopment(product)) {
      assert.equal(cws, "In development", `${product.slug}: status "${product.status}" derived "${cws}"`);
    } else {
      assert.equal(product.status, "Live", `${product.slug}: helper/status drift`);
      assert.equal(cws, "Published", `${product.slug}: status "Live" derived "${cws}"`);
    }
  }
  assert.ok(checked > 0, "expected at least one product with a schema block");
});

test("every literal status string in the source is recognised by exactly one helper", () => {
  assert.ok(literalStatuses.length > 0, "expected at least one product status in source");
  for (const status of literalStatuses) {
    const hits = [isProductLive({ status }), isProductInDevelopment({ status })].filter(Boolean);
    assert.equal(hits.length, 1, `status "${status}" matched ${hits.length} helpers`);
  }
});

test("helpers reject unknown or missing status values", () => {
  for (const status of [undefined, "", "live", "Coming soon"]) {
    assert.equal(isProductLive({ status }), false);
    assert.equal(isProductInDevelopment({ status }), false);
  }
});

// Regression guard for lib/site-data.ts isProductInDevelopment: only the exact
// literal "In development" flips the in-development CTA/badge. A typo, case or
// whitespace change, a renamed status, or any other truthy value must be false.
test("isProductInDevelopment returns true only for the exact literal \"In development\"", () => {
  assert.equal(isProductInDevelopment({ status: "In development" }), true);
  const nearMisses = [
    "in development",
    "IN DEVELOPMENT",
    "In Development",
    "In development ",
    " In development",
    "In-development",
    "Indevelopment",
    "In dev",
    "Development",
    "In developement",
    "Live",
    true,
    1,
    {},
    [],
    ["In development"],
    null,
  ];
  for (const status of nearMisses) {
    assert.equal(
      isProductInDevelopment({ status }),
      false,
      `status ${JSON.stringify(status)} must not count as In development`,
    );
  }
});

// Drift guard: every product status is a ProductStatus member, and the README
// product table agrees with lib/site-data.ts (see the strict marker test below).
const productStatusUnion = source.match(/export type ProductStatus\s*=\s*([^;]+);/);
const productStatusValues = [...(productStatusUnion?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const readme = readFileSync(resolve(root, "README.md"), "utf8");
const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const readmeRows = new Map(
  [...readme.matchAll(/^\|\s*\*\*([^*]+)\*\*\s*\|([^|]*)\|/gm)].map((m) => [fold(m[1].trim()), m[2]]),
);

test("every product status is one of the ProductStatus union values", () => {
  assert.ok(productStatusValues.length > 0, "could not read ProductStatus union from lib/site-data.ts");
  for (const product of products) {
    assert.ok(
      productStatusValues.includes(product.status),
      `${product.slug}: status ${JSON.stringify(product.status)} not in ProductStatus (${productStatusValues.join(", ")})`,
    );
  }
});

// Runtime guard independent of TypeScript and of the source-regex union read
// above: the two ProductStatus members are hard-coded here, so a value that
// reaches the runtime catalog via a non-literal assignment, JSON import, or a
// widened type still fails `npm test` instead of silently matching neither
// isProductLive() nor isProductInDevelopment(). `status` is required on
// Product, so a missing value fails too (unlike the smoke test's optional skip).
test("every product.status is exactly 'Live' or 'In development' (hard-coded ProductStatus literals)", () => {
  const known = ["Live", "In development"];
  assert.ok(products.length > 0, "expected at least one product in the catalog");
  for (const product of products) {
    assert.ok(
      known.includes(product.status),
      `${product.slug}: status ${JSON.stringify(product.status)} is not one of ${known.map((k) => `'${k}'`).join(" or ")}`,
    );
  }
});

// Strict drift guard: every
// README product row must carry exactly one `**<ProductStatus>**` marker and it
// must equal the product's status in lib/site-data.ts, so no row can imply a
// status by omission or name two statuses at once.
test("every README product row carries exactly one status marker equal to site-data status", () => {
  assert.ok(productStatusValues.length > 0, "could not read ProductStatus union from lib/site-data.ts");
  assert.ok(readmeRows.size > 0, "no product rows found in README.md");
  const markerRe = new RegExp(`\\*\\*(${productStatusValues.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\*\\*`, "g");
  for (const product of products) {
    const row = readmeRows.get(fold(product.name));
    assert.ok(row !== undefined, `${product.slug}: "${product.name}" has no row in the README product table`);
    const markers = [...row.matchAll(markerRe)].map((m) => m[1]);
    assert.equal(
      markers.length,
      1,
      `${product.slug}: README row must carry exactly one status marker, found ${markers.length} (${markers.join(", ") || "none"})`,
    );
    assert.equal(markers[0], product.status, `${product.slug}: README says "${markers[0]}", site-data says "${product.status}"`);
  }
});

// Drift guard: slugs are URL path segments (app/products/[slug]), so each must
// be plain ASCII lowercase-hyphenated and derived from the product name after
// folding diacritics (e.g. "Fachsprachprüfung" -> "fachsprachprufung"). Some
// slugs are deliberately shorter than the name ("azure-compliance-matrix" keeps
// every token, others drop some), so every slug token must be a token of the
// folded name rather than the whole. A renamed product keeps its published URL:
// Forge (TASK-338) keeps /products/light, its slug from before the rename, so
// existing links do not break; its slug tokens are listed here explicitly.
const renamedSlugTokens = { light: ["light"] };
const slugify = (s) => fold(s).replace(/[^a-z0-9\s-]/g, "").trim().split(/[\s-]+/).filter(Boolean);

test("every product slug is ASCII, unique and derived from the diacritic-folded product name", () => {
  const seen = new Set();
  for (const product of products) {
    assert.match(product.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${product.slug}: slug must be lowercase ASCII with single hyphens`);
    assert.ok(!seen.has(product.slug), `${product.slug}: duplicate slug`);
    seen.add(product.slug);
    const nameTokens = (renamedSlugTokens[product.slug] ?? slugify(product.name));
    for (const token of product.slug.split("-")) {
      assert.ok(
        nameTokens.includes(token),
        `${product.slug}: token "${token}" is not in folded name "${nameTokens.join("-")}" (from "${product.name}")`,
      );
    }
  }
});

// Drift guard (both directions): the README product table lists exactly the
// products in lib/site-data.ts — no missing rows, no stale rows for removed or
// renamed products, and no duplicate rows. Add a product to both places, or
// remove it from both.
const readmeRowNames = [...readme.matchAll(/^\|\s*\*\*([^*]+)\*\*\s*\|/gm)].map((m) => fold(m[1].trim()));

test("README product table lists exactly the products in lib/site-data.ts, once each", () => {
  const productNames = products.map((p) => fold(p.name));
  assert.deepEqual(
    [...readmeRowNames].sort(),
    [...productNames].sort(),
    "README product rows must correspond one-to-one with lib/site-data.ts products",
  );
  assert.equal(new Set(readmeRowNames).size, readmeRowNames.length, "README has duplicate product rows");
  assert.equal(new Set(productNames).size, productNames.length, "lib/site-data.ts has duplicate product names");
});

// The site-wide keywords are written by hand, so a new or renamed product can
// be missing from them. The array is read from the syntax tree: a name that is
// commented out or only appears in a description does not count.
function layoutKeywords() {
  const layout = ts.createSourceFile(
    "layout.tsx",
    readFileSync(resolve(root, "app/layout.tsx"), "utf8"),
    ts.ScriptTarget.ES2022,
    true,
    ts.ScriptKind.TSX,
  );
  const lists = [];
  const visit = (node) => {
    if (ts.isPropertyAssignment(node) && node.name.getText() === "keywords" && ts.isArrayLiteralExpression(node.initializer)) {
      lists.push(node.initializer.elements.filter(ts.isStringLiteralLike).map((element) => element.text));
    }
    ts.forEachChild(node, visit);
  };
  visit(layout);
  assert.equal(lists.length, 1, "app/layout.tsx must have exactly one keywords array");
  return lists[0];
}

test("every product name is one of the site-wide keywords in app/layout.tsx", () => {
  const keywords = layoutKeywords();
  const missing = products.map((product) => product.name).filter((name) => !keywords.includes(name));
  assert.deepEqual(missing, [], "add these product names to metadata.keywords in app/layout.tsx");
});

// Every "In development" product must link a real place to follow progress
// (`trackingDoc`): an https URL or a repository-relative doc that exists.
// Without it, a product can sit behind a stale status label indefinitely
// and the "Follow development" CTA has nothing real to point at.
test("every In development product links a real trackingDoc", () => {
  const inDev = products.filter((p) => isProductInDevelopment(p));
  assert.ok(inDev.length > 0, "expected at least one In development product in the catalog");
  for (const product of inDev) {
    assert.equal(
      typeof product.trackingDoc,
      "string",
      `${product.slug}: In development products must set trackingDoc`,
    );
    const doc = product.trackingDoc.trim();
    assert.ok(doc.length > 0, `${product.slug}: trackingDoc must not be empty`);
    if (/^https:\/\//.test(doc)) {
      assert.doesNotThrow(() => new URL(doc), `${product.slug}: trackingDoc "${doc}" is not a valid URL`);
    } else {
      assert.ok(
        existsSync(resolve(root, doc)),
        `${product.slug}: trackingDoc "${doc}" is neither an https URL nor an existing repo file`,
      );
    }
  }
});

// `trackingDoc` is test-only data until an ADR covers rendering it in the UI
// (ripple-5, nimbus-6, harbor-9; folded into one guard by juniper-5). Rendering
// it on a page (a "why not yet live" note, a progress link) is a product-surface
// decision the owner makes in docs/decisions/ (agents may not write there), so
// any UI file that reads it must be covered by an ADR. The guard names the ADR
// it expects (TRACKING_DOC_ADR) so a card proposing to render trackingDoc can be
// filtered at planning time ("does that file exist on main?") instead of a
// worker discovering the hard stop mid-run (iris, job 20261005T045531Z). Any
// other ADR in docs/decisions/ that mentions trackingDoc also satisfies the
// guard, so the owner is free to pick a different file name. Scan every
// components/**/*.tsx and app/**/page.tsx via readdir so a new section or route
// is covered without editing this list.
const TRACKING_DOC_ADR = "docs/decisions/render-tracking-doc-in-ui.md";

test("no UI file (components/**/*.tsx, app/**/page.tsx) renders trackingDoc unless an ADR in docs/decisions/ covers it", () => {
  const uiFiles = [
    ...readdirSync(resolve(root, "components"), { recursive: true })
      .filter((f) => f.endsWith(".tsx"))
      .map((f) => `components/${f}`),
    ...readdirSync(resolve(root, "app"), { recursive: true })
      .filter((f) => f === "page.tsx" || f.endsWith("/page.tsx"))
      .map((f) => `app/${f}`),
  ];
  for (const must of ["components/product-grid.tsx", "components/home/products-section.tsx", "app/products/[slug]/page.tsx"]) {
    assert.ok(uiFiles.includes(must), `${must} must be in the scanned UI files`);
  }
  const adrs = readdirSync(resolve(root, "docs/decisions"))
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .filter((f) => /trackingDoc/.test(readFileSync(resolve(root, "docs/decisions", f), "utf8")));
  const covered = existsSync(resolve(root, TRACKING_DOC_ADR)) || adrs.length > 0;
  for (const file of uiFiles) {
    const src = readFileSync(resolve(root, file), "utf8");
    if (!/\btrackingDoc\b/.test(src)) continue;
    assert.ok(
      covered,
      `${file} renders trackingDoc but ${TRACKING_DOC_ADR} does not exist and no ADR in docs/decisions/ mentions trackingDoc. ` +
        "Rendering trackingDoc is an owner decision (Tier 2): do not plan or run a job for it until that ADR is on main.",
    );
  }
});

// The AI lab lives on /ai. Its availability and the grid's must agree with
// the catalogue, not with a second, hard-coded launch announcement.
const skipWithoutOut = { skip: !existsSync(resolve(root, "out")) && "run `npm run build` first" };
test("static export (out/) /ai shows the catalogue status for Forge", skipWithoutOut, () => {
  const light = products.find((p) => p.slug === "light");
  assert.ok(light, "catalogue must list Forge");
  const page = readFileSync(resolve(root, "out", "ai.html"), "utf8");
  const status = page.match(/data-testid="ai-status"[^>]*>([^<·]+)/)?.[1].trim();
  assert.equal(status, light.status, "the AI page must show Forge's current availability");
});

// In-development CTA/canonical invariant (ember-4): while a product is
// "In development" its domain is not launched, so the product page must keep
// the canonical URL on the internal /products/<slug> path rather than the
// external product domain (e.g. ai.lamplitlabs.com). Checked against the
// source of app/products/[slug]/page.tsx so it does not depend on out/.
test("every In development product resolves its canonical URL to the internal /products/<slug> path", () => {
  const src = readFileSync(resolve(root, "app/products/[slug]/page.tsx"), "utf8");
  const gate = src.match(
    /const canonicalUrl = isProductInDevelopment\(product\)\s*\?\s*internalUrl\s*:\s*\(product\.canonicalUrl \?\? internalUrl\);/,
  );
  assert.ok(gate, "page.tsx must gate canonicalUrl on isProductInDevelopment(product) falling back to internalUrl");
  const inDev = products.filter((p) => isProductInDevelopment(p));
  assert.ok(inDev.length > 0, "expected at least one In development product in the catalog");
  for (const product of inDev) {
    const internalUrl = `https://www.lamplitlabs.com/products/${product.slug}`;
    // Mirror the page's resolution: In development always wins over product.canonicalUrl.
    const resolved = isProductInDevelopment(product) ? internalUrl : (product.canonicalUrl ?? internalUrl);
    const path = new URL(resolved).pathname;
    assert.equal(path, `/products/${product.slug}`, `${product.slug}: canonical must be the internal product path`);
    assert.ok(
      !/^https?:\/\/ai\./.test(resolved),
      `${product.slug}: In development canonical "${resolved}" must not point at an external ai.* domain`,
    );
  }
});

// Regression guard: lib/site-data.ts is the single source of truth for the
// Forge product's external URL. Any other source file (components/, app/, lib/)
// that hard-codes 'ai.lamplitlabs.com' bypasses the status gating in site-data
// and can leak the not-yet-public host into the export.
test("literal 'ai.lamplitlabs.com' appears only in lib/site-data.ts (single source of truth)", () => {
  const skip = new Set(["node_modules", ".next", "out"]);
  const files = [];
  for (const dir of ["components", "app", "lib"]) {
    const base = resolve(root, dir);
    if (!existsSync(base)) continue;
    for (const entry of readdirSync(base, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const full = resolve(entry.parentPath ?? entry.path, entry.name);
      const rel = full.slice(root.length + 1);
      if (rel.split("/").some((seg) => skip.has(seg))) continue;
      if (!/\.(tsx?|mjs|cjs|jsx?|json)$/.test(entry.name)) continue; // code only; app/globals.css has a prose comment naming the host
      files.push(rel);
    }
  }
  assert.ok(files.length > 0, "expected to scan at least one source file");
  const offenders = files.filter(
    (rel) => rel !== "lib/site-data.ts" && readFileSync(resolve(root, rel), "utf8").includes("ai.lamplitlabs.com"),
  );
  assert.deepEqual(offenders, [], `'ai.lamplitlabs.com' must only live in lib/site-data.ts; found in: ${offenders.join(", ")}`);
  assert.ok(source.includes("ai.lamplitlabs.com"), "lib/site-data.ts should still define the ai.lamplitlabs.com URL");
});

test("package.json engines.node matches .nvmrc", () => {
  const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
  const nvmrc = readFileSync(resolve(root, ".nvmrc"), "utf8").trim();
  assert.equal(typeof pkg.engines?.node, "string");
  assert.ok(nvmrc.length > 0, ".nvmrc must not be empty");
  // engines.node is a major range ("24.x", Vercel's required form); .nvmrc names the same major
  // (exact "24.1.0" or bare "24"). Compare majors so both files move together.
  const engineMajor = pkg.engines.node.match(/^(\d+)(?:\.(?:x|\*|\d+)){0,2}$/)?.[1];
  const nvmrcMajor = nvmrc.match(/^v?(\d+)(?:\.\d+){0,2}$/)?.[1];
  assert.ok(engineMajor, `engines.node must be a plain version or N.x range, got ${pkg.engines.node}`);
  assert.ok(nvmrcMajor, `.nvmrc must be a plain version, got ${nvmrc}`);
  assert.equal(engineMajor, nvmrcMajor, `engines.node (${pkg.engines.node}) and .nvmrc (${nvmrc}) must share a Node major`);
});

test("every product has a dedicated, length-appropriate metaDescription distinct from longDescription", () => {
  const seen = new Set();
  for (const product of products) {
    const d = product.metaDescription;
    assert.equal(typeof d, "string", `${product.slug}: missing metaDescription (would fall back to longDescription)`);
    assert.ok(d.length >= 50 && d.length <= 160, `${product.slug}: metaDescription length ${d.length} not in 50..160`);
    assert.notEqual(d, product.longDescription, `${product.slug}: metaDescription must not reuse longDescription`);
    assert.ok(!seen.has(d), `${product.slug}: duplicate metaDescription`);
    seen.add(d);
  }
});

// Product-detail hero image guard: every product's `cover` must be a
// root-relative path to a file that exists under public/, so a mistyped
// path or a renamed/deleted SVG under public/covers/ fails the test instead
// of shipping a broken hero image to users.
test("every product's cover file exists in public/", () => {
  assert.ok(products.length > 0, "expected at least one product in the catalog");
  for (const product of products) {
    assert.equal(typeof product.cover, "string", `${product.slug}: cover must be a string`);
    assert.ok(product.cover.startsWith("/"), `${product.slug}: cover "${product.cover}" must be root-relative`);
    const file = resolve(root, "public", product.cover.replace(/^\/+/, ""));
    assert.ok(existsSync(file), `${product.slug}: cover "${product.cover}" not found at public/${product.cover.replace(/^\/+/, "")}`);
  }
});

// Every product `url` is the external CTA target ("Visit <product>"). A typo'd
// or http:// value would send a real visitor to a broken or insecure
// destination, so each must parse as a URL with protocol exactly "https:".
// Seven products carry no canonicalUrl, so this is the only guard on their
// outbound link: also reject whitespace, trailing-slash drift, query/fragment
// noise and two products pointing at the same site (a copy-paste misdirect).
test("every product url is a well-formed, unique https URL without trailing-slash drift", () => {
  const seen = new Map();
  for (const product of products) {
    const u = product.url;
    assert.equal(typeof u, "string", `${product.slug}: url must be a string`);
    assert.equal(u, u.trim(), `${product.slug}: url "${u}" has surrounding whitespace`);
    let parsed;
    assert.doesNotThrow(() => {
      parsed = new URL(u);
    }, `${product.slug}: url "${u}" does not parse as a URL`);
    assert.equal(parsed.protocol, "https:", `${product.slug}: url "${u}" must use https://`);
    assert.equal(parsed.hostname, parsed.hostname.toLowerCase(), `${product.slug}: url host must be lowercase`);
    assert.equal(parsed.search, "", `${product.slug}: url "${u}" must not carry a query string`);
    assert.equal(parsed.hash, "", `${product.slug}: url "${u}" must not carry a fragment`);
    assert.ok(!u.endsWith("/"), `${product.slug}: url "${u}" must not end with a trailing slash`);
    assert.ok(!seen.has(u), `${product.slug}: duplicate url "${u}" (also used by ${seen.get(u)})`);
    seen.set(u, product.slug);
  }
});

// Every product `canonicalUrl` feeds the <link rel="canonical">, the Open
// Graph url and the JSON-LD `url` on the detail page and in the site-wide
// graph. A malformed, http://, trailing-slash or duplicated value would
// misdirect search engines (and the outbound CTA) without any visible build
// error, so guard its shape here the same way metaDescription is guarded.
test("every product canonicalUrl is a well-formed, unique https URL without trailing-slash drift", () => {
  const seen = new Map();
  for (const product of products) {
    const c = product.canonicalUrl;
    if (c === undefined) continue;
    assert.equal(typeof c, "string", `${product.slug}: canonicalUrl must be a string when set`);
    assert.equal(c, c.trim(), `${product.slug}: canonicalUrl "${c}" has surrounding whitespace`);
    let parsed;
    assert.doesNotThrow(() => {
      parsed = new URL(c);
    }, `${product.slug}: canonicalUrl "${c}" does not parse as a URL`);
    assert.equal(parsed.protocol, "https:", `${product.slug}: canonicalUrl "${c}" must use https://`);
    assert.equal(parsed.hostname, parsed.hostname.toLowerCase(), `${product.slug}: canonicalUrl host must be lowercase`);
    assert.equal(parsed.search, "", `${product.slug}: canonicalUrl "${c}" must not carry a query string`);
    assert.equal(parsed.hash, "", `${product.slug}: canonicalUrl "${c}" must not carry a fragment`);
    assert.ok(!c.endsWith("/"), `${product.slug}: canonicalUrl "${c}" must not end with a trailing slash`);
    // canonicalUrl must stay on the same origin as the outbound `url`, so the
    // canonical never points visitors/crawlers at a different site than the CTA.
    assert.equal(parsed.origin, new URL(product.url).origin, `${product.slug}: canonicalUrl "${c}" origin differs from url "${product.url}"`);
    assert.ok(!seen.has(c), `${product.slug}: duplicate canonicalUrl "${c}" (also used by ${seen.get(c)})`);
    seen.set(c, product.slug);
  }
});

test("product grid renders a visible empty-state message when a category filter matches nothing", () => {
  const grid = readFileSync(resolve(root, "components/product-grid.tsx"), "utf8");
  // The empty state must be gated on the filtered list being empty, carry a
  // user-readable message, and offer a way back to the full catalog.
  const gate = grid.indexOf("filteredProducts.length === 0 && (");
  assert.ok(gate !== -1, "empty state is conditional on zero filtered products");
  const block = grid.slice(gate, grid.indexOf("</p>", gate));
  assert.match(block, /No products in this category yet\./);
  assert.match(block, /role="status"/);
  assert.match(block, /data-testid="product-grid-empty"/);
  assert.match(block, /setActiveCategory\("All"\)/);
  // A miss caused only by the category filter names it and keeps the search.
  assert.match(block, /No products in \{activeCategory\} match/);
  assert.match(block, /data-testid="product-search-all-categories"/);
});

// Check the status and actions against the catalogue, not against each other:
// a card with both a wrong badge and the wrong links must still fail.
test("static export (out/) every card shows its actual availability and offers the correct product links", skipWithoutOut, () => {
  const home = readFileSync(resolve(root, "out", "index.html"), "utf8");
  const grid = home.match(/<section\b[^>]*id="products"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(grid, "expected the products section");
  const cards = grid.split(/(?=<[a-z]+\b[^>]*\bproduct-grid_card__)/).slice(1);
  assert.equal(cards.length, products.length);
  for (const product of products) {
    const { name, slug, status, url } = product;
    const card = cards.find((html) => html.match(/product-grid_name__[^>]*>([^<]+)/)?.[1] === name);
    assert.ok(card, `missing card for ${name}`);
    const badges = [...card.matchAll(/product-grid_status__[^>]*>(?:<[^>]+>)*\s*([^<]+)/g)];
    assert.deepEqual(badges.map((m) => m[1].trim()), [status], `${name}: expected one correct status badge`);

    const details = `/products/${slug}`;
    const live = isProductLive(product);
    const links = [...card.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, body]) => ({
      href: attrs.match(/\bhref="([^"]*)"/)?.[1],
      label: attrs.match(/aria-label="([^"]*)"/)?.[1],
      // Each action is plain text followed by an optional decorative arrow.
      text: body.match(/^([^<]+)(?:<svg\b[^>]*>(?:<[^>]+>)*<\/svg>)?$/)?.[1].trim() ?? "",
    }));
    // A live card's body can also point to its product page. Only live cards
    // may send visitors off-site, and only to the product they selected.
    const actions = links.filter((link) => link.label || link.href !== details);
    const action = live ? "Learn more" : "See progress";
    const expected = [{ href: details, label: `${action}: ${name}`, text: action }];
    if (live) expected.push({ href: url, label: `Visit site: ${name}`, text: "Visit site" });
    assert.deepEqual(actions.sort((a, b) => a.text.localeCompare(b.text)), expected, `${name}: product actions`);
  }
});

test("every product carries a statusSince month and the detail page surfaces it", () => {
  const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;
  for (const product of products) {
    assert.match(
      product.statusSince ?? "",
      monthPattern,
      `${product.slug}: statusSince must be YYYY-MM so visitors see when "${product.status}" took effect`,
    );
  }
  const page = readFileSync(new URL("../app/products/[slug]/page.tsx", import.meta.url), "utf8");
  assert.ok(page.includes("product.statusSince"), "product detail page must render statusSince next to the status label");
  // Visitors read "March 2026", never the catalog's machine form "2026-03", in
  // the status badge and in the stale-status note alike.
  const { formatStatusSince } = siteData;
  assert.equal(formatStatusSince("2026-03"), "March 2026");
  assert.equal(formatStatusSince("2026-01"), "January 2026", "the month must not slip in a time zone behind UTC");
  assert.equal(formatStatusSince("2026-12"), "December 2026");
  assert.equal(formatStatusSince("not-a-month"), "not-a-month");
  assert.equal(
    page.split("{formatStatusSince(product.statusSince)}").length - 1,
    2,
    "the status badge and the stale-status note must both format statusSince for readers",
  );
  assert.ok(!page.includes("{product.statusSince}"), "product detail page must not print the raw YYYY-MM month");
});

test("every product carries a lastUpdated date and the detail page surfaces it", () => {
  const { formatLastUpdated } = siteData;
  const datePattern = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
  for (const product of products) {
    assert.match(
      product.lastUpdated ?? "",
      datePattern,
      `${product.slug}: lastUpdated must be YYYY-MM-DD so visitors see when the listing last changed`,
    );
    assert.ok(
      product.lastUpdated >= `${product.statusSince}-01`,
      `${product.slug}: lastUpdated (${product.lastUpdated}) must not predate statusSince (${product.statusSince})`,
    );
  }
  assert.equal(formatLastUpdated("2026-10-06"), "6 October 2026");
  assert.equal(formatLastUpdated("not-a-date"), "not-a-date");
  const page = readFileSync(new URL("../app/products/[slug]/page.tsx", import.meta.url), "utf8");
  assert.ok(page.includes("product.lastUpdated"), "product detail page must render lastUpdated");
  assert.ok(page.includes("formatLastUpdated("), "product detail page must format lastUpdated for readers");
});

test("every in-development product carries a roadmapNote and the detail page surfaces it", () => {
  for (const product of products.filter((p) => p.status === "In development")) {
    assert.ok(
      typeof product.roadmapNote === "string" && product.roadmapNote.trim().length >= 20,
      `${product.slug}: in-development products need a one-line roadmapNote so visitors see a reason/plan, not only a date`,
    );
  }
  const page = readFileSync(new URL("../app/products/[slug]/page.tsx", import.meta.url), "utf8");
  assert.ok(page.includes("product.roadmapNote"), "product detail page must render roadmapNote next to the in-development status badge");
});

// Product grid filter is shareable: the active category is read from
// `?category=<ProductCategory>` on mount and written back on click, so a user
// who filters to e.g. /?category=AI can reload, bookmark or share that view
// instead of landing on "All" again (meridian, 20261008T075427Z-meridian-2).
test("product grid syncs the active category filter with the ?category= URL query param", () => {
  const grid = readFileSync(resolve(root, "components/product-grid.tsx"), "utf8");
  assert.match(grid, /const CATEGORY_QUERY_PARAM = "category";/, "query param must be named `category`");
  assert.match(
    grid,
    /new URLSearchParams\(window\.location\.search\)\.get\(\s*CATEGORY_QUERY_PARAM\s*\)/,
    "must read ?category= from the URL on mount",
  );
  assert.match(
    grid,
    /const category = categoryFromParam\(param, productCategories\);\s+if \(category\) setActiveCategoryState\(category\);/,
    "only a ?category= value that names a real category is applied (behaviour: tests/product-search.test.mjs)",
  );
  assert.match(
    grid,
    /url\.searchParams\.set\(CATEGORY_QUERY_PARAM, category\)/,
    "clicking a filter must write ?category= back to the URL",
  );
  assert.match(
    grid,
    /url\.searchParams\.delete\(CATEGORY_QUERY_PARAM\)/,
    "selecting All must drop the param so the default view has a clean URL",
  );
  assert.match(grid, /window\.history\.replaceState\(/, "must not push history entries per click");
  // A shared filter link must show the filtered grid immediately: on mount with a
  // valid ?category=, scroll to the #products section instead of leaving the hero.
  assert.match(grid, /const PRODUCTS_SECTION_ID = "products";/, "must target the #products section");
  assert.match(
    grid,
    /getElementById\(PRODUCTS_SECTION_ID\)\s*\?\.scrollIntoView\(/,
    "must scroll to #products when the page loads with a valid ?category= param",
  );
  assert.match(grid, /if \(!window\.location\.hash\)/, "an explicit #anchor in the URL must win over the auto-scroll");
  const section = readFileSync(resolve(root, "components/home/products-section.tsx"), "utf8");
  assert.match(section, /id="products"/, "the products section must keep id=\"products\" for the scroll target");
  // AI is a real ProductCategory, so /?category=AI resolves to a pre-selected filter.
  const siteData = readFileSync(resolve(root, "lib/site-data.ts"), "utf8");
  const cats = siteData.match(/export const productCategories: ProductCategory\[\] = \[([\s\S]*?)\];/)?.[1] ?? "";
  assert.ok(/"AI"/.test(cats), "AI must be a productCategories entry for /?category=AI to pre-select it");
});

// statusSince is shown to visitors as "Live since March 2026" / "In development
// since March 2026", so a wrong or forgotten month is a user-facing accuracy bug.
// Two time-based guards: the month can never be in the future (a typo or a
// pre-dated edit), and an "In development" label older than 12 months is
// treated as forgotten — the status (or the month, with a fresh roadmapNote)
// must be revisited rather than silently advertising a stale promise.
test("statusSince is not in the future and in-development labels are not >12 months stale", () => {
  const now = new Date();
  const currentMonths = now.getUTCFullYear() * 12 + now.getUTCMonth();
  for (const product of products) {
    const [year, month] = (product.statusSince ?? "").split("-").map(Number);
    const sinceMonths = year * 12 + (month - 1);
    assert.ok(
      sinceMonths <= currentMonths,
      `${product.slug}: statusSince ${product.statusSince} is in the future; the "${product.status}" label cannot have taken effect yet`,
    );
    if (product.status === "In development") {
      assert.ok(
        currentMonths - sinceMonths <= staleInDevelopmentMonths,
        `${product.slug}: "In development since ${product.statusSince}" is more than 12 months old; update status, or refresh statusSince and roadmapNote so visitors see current progress`,
      );
    }
  }
});

// If the catalog ever does go stale (the guard above is only a warning for the
// maintainer at test time), visitors must not be left with an indefinite
// "coming soon": the detail page renders an explicit stale-status note driven
// by isProductStatusStale, which shares the 12-month threshold with the guard.
test("isProductStatusStale flags in-development labels older than the threshold and the detail page renders the note", () => {
  const at = new Date(Date.UTC(2027, 9, 1)); // 2027-10
  assert.equal(isProductStatusStale({ status: "In development", statusSince: "2026-09" }, at), true, "13 months is stale");
  assert.equal(isProductStatusStale({ status: "In development", statusSince: "2026-10" }, at), false, "exactly 12 months is not stale");
  assert.equal(isProductStatusStale({ status: "Live", statusSince: "2020-01" }, at), false, "Live products are never stale");
  assert.equal(isProductStatusStale({ status: "In development", statusSince: "" }, at), false, "unparsable month is not flagged");
  for (const product of products) {
    assert.equal(isProductStatusStale(product), false, `${product.slug}: catalog must not ship a stale in-development label`);
  }
  const page = readFileSync(resolve(root, "app/products/[slug]/page.tsx"), "utf8");
  assert.ok(page.includes("isProductStatusStale(product)"), "detail page must compute staleness from the shared helper");
  assert.ok(page.includes('data-testid="stale-status-note"'), "detail page must render the stale-status note");
});

// docs/features/hive-product-entry.md: the product is named "Hive" and
// hivefleet.dev is only its website. A later copy edit must not rename the
// product after its domain, point the card somewhere else, or tell search
// engines that a binary for macOS and Linux is a web app.
test("Hive is listed under its own name, links to hivefleet.dev and is never called Hivefleet", () => {
  const hive = products.find((p) => p.slug === "hive");
  assert.ok(hive, 'catalog must list a product with slug "hive"');
  assert.equal(hive.name, "Hive");
  assert.equal(hive.url, "https://hivefleet.dev");
  assert.equal(hive.status, "Live");
  assert.equal(hive.category, "Developer Tools");
  assert.equal(hive.cover, "/covers/hive.svg");
  assert.equal(hive.operatingSystem, "macOS, Linux", "Hive is an installed binary, so the JSON-LD default \"Web\" would be wrong");
  assert.equal(hive.highlights.length, 4, "Hive lists four key features like the other tools");

  // Every "hivefleet" in public copy is the domain "hivefleet.dev", never the name.
  const withoutDomain = (text) => text.replace(/hivefleet\.dev/gi, "");
  const copy = {
    name: hive.name,
    title: hive.title,
    description: hive.description,
    longDescription: hive.longDescription,
    metaDescription: hive.metaDescription,
    tags: hive.tags.join(" "),
    highlights: hive.highlights.flatMap((h) => [h.title, h.description]).join(" "),
    "public/covers/hive.svg": readFileSync(resolve(root, "public/covers/hive.svg"), "utf8"),
    "README.md": readme,
    "app/layout.tsx": readFileSync(resolve(root, "app/layout.tsx"), "utf8"),
  };
  for (const [where, text] of Object.entries(copy)) {
    assert.doesNotMatch(withoutDomain(text), /hive\s*fleet/i, `${where} calls the product "Hivefleet"; the name is Hive and hivefleet.dev is its website`);
  }
  // The domain stays in the searchable copy, so typing "hivefleet" finds Hive.
  assert.match(hive.longDescription, /hivefleet\.dev/, "long description must name the website hivefleet.dev");
  assert.match(copy["app/layout.tsx"], /agent harness Hive/, "site-wide description must name Hive with the other products");
});

// docs/features/amistio-product-entry.md: Amistio is animated cards and
// invitations at www.amistio.com. The agent builder it once was stays retired,
// and its copy names no price (cards are free today, packs are switched off)
// and no app (the iPhone app is not in the App Store).
test("Amistio is listed as cards and invitations, links to www.amistio.com and names no price, app or agent builder", () => {
  const amistio = products.find((p) => p.slug === "amistio");
  assert.ok(amistio, 'catalog must list a product with slug "amistio"');
  assert.equal(amistio.name, "Amistio");
  assert.equal(amistio.url, "https://www.amistio.com");
  assert.equal(amistio.status, "Live");
  assert.equal(amistio.statusSince, "2026-11");
  assert.equal(amistio.category, "Celebrations");
  assert.ok(siteData.productCategories.includes("Celebrations"), "Celebrations must be a tab of the product grid");
  assert.equal(amistio.cover, "/covers/amistio.svg");
  assert.ok(existsSync(resolve(root, "public/covers/amistio.svg")), "public/covers/amistio.svg is missing");
  assert.equal(amistio.operatingSystem, undefined, "amistio.com is a web product; no app platform is claimed");
  const copy = [
    amistio.name, amistio.title, amistio.description, amistio.longDescription, amistio.metaDescription,
    amistio.tags.join(" "), amistio.highlights.flatMap((h) => [h.title, h.description]).join(" "),
    readFileSync(resolve(root, "public/covers/amistio.svg"), "utf8"),
  ].join(" ");
  assert.doesNotMatch(copy, /agent|builder|\bAI\b/i, "Amistio is cards and invitations, not an AI agent builder");
  assert.doesNotMatch(copy, /[€$£]|\bprice|\bpaid\b|\bfree\b|\bpacks?\b|subscription/i, "Amistio's copy must not state a price");
  assert.doesNotMatch(copy, /\bapps?\b|App Store|iPhone|Android|Google Play|download/i, "Amistio's copy must not mention an app");
  const readmeRow = readme.split("\n").find((line) => line.startsWith("| **Amistio** |"));
  // Compare the parsed link targets, not a substring, so a row linking
  // another host that merely contains "https://www.amistio.com" fails.
  const linkHosts = [...(readmeRow ?? "").matchAll(/\]\(([^)\s]+)\)/g)].map((m) => {
    try {
      const url = new URL(m[1]);
      return `${url.protocol}//${url.host}`;
    } catch {
      return null;
    }
  });
  assert.ok(linkHosts.some((origin) => origin === "https://www.amistio.com"), "README row must link https://www.amistio.com");
});

// "Explore our other products" (product/related-same-category): a product
// page lists every other product exactly once, with its own category's
// products first, so a visitor on Eszett meets the other Education apps
// before Forge. Catalogue order is kept within each group.
test("relatedProducts lists the same-category products first, every other product once", () => {
  const { relatedProducts } = siteData;
  assert.equal(typeof relatedProducts, "function");
  for (const product of products) {
    const related = relatedProducts(products, product.slug).map((p) => p.slug);
    const others = products.filter((p) => p.slug !== product.slug);
    const siblings = others.filter((p) => p.category === product.category).map((p) => p.slug);
    const rest = others.filter((p) => p.category !== product.category).map((p) => p.slug);
    assert.deepEqual(related, [...siblings, ...rest], `${product.slug}: same-category products first, catalogue order kept`);
  }
  assert.deepEqual(
    relatedProducts(products, "no-such-product").map((p) => p.slug),
    products.map((p) => p.slug),
    "an unknown slug gets the whole catalogue in order",
  );
});

// /terms and /privacy list every product with its own legal pages, read from
// productLegal (docs/features/company-legal-pages.md). A new product must get
// an entry, even an empty one, so somebody decides what its pages are.
test("productLegal has an entry for every product, with https links on the product's own site", () => {
  const { productLegal, productLegalLinks, company } = siteData;
  assert.equal(typeof productLegalLinks, "function");
  assert.equal(company.identitySource, "https://eszett.lamplitlabs.com/imprint");
  for (const product of products) {
    assert.ok(
      Object.hasOwn(productLegal, product.slug),
      `productLegal in lib/site-data.ts needs an entry for "${product.slug}" (use {} when it has no legal pages)`,
    );
    const hosts = [product.url, product.websiteUrl].filter(Boolean).map((u) => new URL(u).hostname);
    for (const [kind, href] of Object.entries(productLegal[product.slug])) {
      const url = new URL(href);
      assert.equal(url.protocol, "https:", `${product.slug} ${kind} must be https`);
      assert.ok(hosts.includes(url.hostname), `${product.slug} ${kind} (${href}) must be on the product's own site (${hosts.join(", ")})`);
    }
  }
  assert.deepEqual(productLegalLinks("no-such-product"), {});
});
