// Route/asset smoke test (no extra dependencies).
// Catches the UX regressions static checks miss: a product route missing from
// the sitemap, a cover or icon that points at a file not in public/, and -
// when `npm run build` has produced out/ - a route with no exported HTML or an
// HTML page referencing a local asset that does not exist.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = resolve(fileURLToPath(import.meta.url), "..", "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

const siteData = read("lib/site-data.ts");
const slugs = [...siteData.matchAll(/^\s*slug:\s*"([^"]+)"/gm)].map((m) => m[1]);
const covers = [...siteData.matchAll(/^\s*cover:\s*"([^"]+)"/gm)].map((m) => m[1]);
// Static (non-product) routes exported from app/: each needs an app/<route>/page.tsx.
const staticRoutes = ["/ai", "/privacy", "/terms"];
const routes = ["/", ...staticRoutes, ...slugs.map((s) => `/products/${s}`)];

// Cookie banner trust gap (kestrel-2): "We use cookies for analytics" must
// link to a real /privacy page explaining what is collected and why, and the
// footer must carry the same link so the page stays reachable after the
// banner is dismissed.
test("cookie banner and footer link to an existing /privacy route", () => {
  assert.ok(existsSync(resolve(root, "app", "privacy", "page.tsx")), "app/privacy/page.tsx must exist");
  assert.match(read("components/cookie-consent.tsx"), /href="\/privacy"/, "cookie banner must link to /privacy");
  assert.match(read("components/home/footer.tsx"), /href="\/privacy"/, "footer must link to /privacy");
  assert.match(read("components/home/footer.tsx"), /href="\/terms"/, "footer must link to /terms");
  const privacy = read("app/privacy/page.tsx");
  assert.match(privacy, /Plausible/, "privacy page must name the cookieless analytics that always runs");
  assert.match(privacy, /Google Analytics/, "privacy page must name the consent-gated analytics");
});

// Consent save-failure notice (quartz-3): a visitor whose storage write failed
// must get a working retry of the same choice, not only a "Dismiss" button,
// so the banner stops coming back once storage is available again.
test("consent save-failed notice offers a retry that re-attempts the failed write", () => {
  const src = read("components/cookie-consent.tsx");
  assert.match(src, /data-testid="cookie-consent-retry-save"/, "save-failed notice must have a retry control");
  assert.match(src, /function retrySave\(\)\s*\{\s*choose\(failedChoice\);/, "retry must re-run the same failed choice");
  assert.match(src, /if \(setConsent\(value\)\) \{\s*setSaveFailed\(false\);/, "a successful retry must clear the notice");
});

test("site data defines products with unique slugs", () => {
  assert.ok(slugs.length > 0, "expected at least one product slug");
  assert.equal(new Set(slugs).size, slugs.length, "duplicate product slug");
});

test("every product cover image exists in public/", () => {
  assert.equal(covers.length, slugs.length, "every product needs a cover");
  for (const cover of covers) {
    assert.ok(cover.startsWith("/"), `cover must be root-relative: ${cover}`);
    assert.ok(existsSync(resolve(root, "public", cover.slice(1))), `missing ${cover}`);
  }
});

test("icons and og image referenced from app/layout.tsx exist in public/", () => {
  const layout = read("app/layout.tsx");
  const refs = [...layout.matchAll(/"(\/[\w./-]+\.(?:png|svg|ico|webmanifest|json))"/g)].map((m) => m[1]);
  assert.ok(refs.length > 0, "expected asset references in layout");
  for (const ref of refs) {
    assert.ok(existsSync(resolve(root, "public", ref.slice(1))), `missing ${ref}`);
  }
});

// app/sitemap.ts generates sitemap.xml from lib/site-data.ts at build time, so a
// hand-maintained public/sitemap.xml must not shadow it (silent drift).
test("app/sitemap.ts derives product URLs from lib/site-data.ts and no static sitemap shadows it", () => {
  assert.ok(!existsSync(resolve(root, "public", "sitemap.xml")), "public/sitemap.xml must not exist; app/sitemap.ts generates it");
  const src = read("app/sitemap.ts");
  assert.match(src, /from "@\/lib\/site-data"/, "app/sitemap.ts must import the product catalog");
  assert.match(src, /products\.map\(/, "app/sitemap.ts must map over products");
  for (const route of staticRoutes) {
    assert.ok(src.includes(`"${route}"`), `app/sitemap.ts must list static route ${route}`);
  }
});

test("internal links in app/ and components/ point at known routes", () => {
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.tsx?$/.test(name)) files.push(p);
    }
  };
  walk(resolve(root, "app"));
  walk(resolve(root, "components"));
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/href=["'](\/[^"'#?${}]*)["']/g)) {
      const href = m[1].replace(/\/$/, "") || "/";
      assert.ok(routes.includes(href), `${file.slice(root.length + 1)} links to unknown route ${href}`);
    }
  }
});

// Only runs against a real static export; `npm run build` produces out/.
// `npm test` builds first so these never skip there; `npm run test:unit` skips them when out/ is absent.
const skipWithoutOut = { skip: !existsSync(resolve(root, "out")) && "run `npm run build` first" };

test("static export (out/) sitemap.xml lists exactly the routes the app exports", skipWithoutOut, () => {
  const sitemap = readFileSync(resolve(root, "out", "sitemap.xml"), "utf8");
  const locs = [...sitemap.matchAll(/<loc>https:\/\/www\.lamplitlabs\.com(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(new Set(locs), new Set(routes));
  assert.equal(locs.length, routes.length, "sitemap must not repeat a route");
});

// Kenntnistrainer closes on 2027-02-03 and its domain expires on 2027-04-30,
// after which someone else could own it
// (docs/features/kenntnistrainer-retirement.md). How it fails: a page, the
// sitemap or a cover names or links to the product again.
test("static export (out/) has no Kenntnistrainer page, cover, name or link", skipWithoutOut, () => {
  const out = resolve(root, "out");
  const files = readdirSync(out, { recursive: true }).map(String);
  assert.deepEqual(files.filter((file) => /kenntnis/i.test(file)), [], "no exported file is named after it");
  for (const file of ["index.html", "sitemap.xml"]) assert.ok(files.includes(file), `${file} is exported`);
  for (const file of files.filter((name) => /\.(html|xml|txt|js|json)$/.test(name))) {
    if (statSync(join(out, file)).isDirectory()) continue; // chunks/app/sitemap.xml/
    assert.doesNotMatch(readFileSync(join(out, file), "utf8"), /kenntnis/i, `${file} still names it`);
  }
});

// app/sitemap.ts feeds each product's `lastUpdated` (lib/site-data.ts) into
// lastModified so search engines can see which product pages changed.
test("static export (out/) sitemap.xml carries a <lastmod> for each product route", skipWithoutOut, () => {
  const sitemap = readFileSync(resolve(root, "out", "sitemap.xml"), "utf8");
  const lastUpdated = [...siteData.matchAll(/^\s*lastUpdated:\s*"([^"]+)"/gm)].map((m) => m[1]);
  assert.equal(lastUpdated.length, slugs.length, "every product needs a lastUpdated date");
  for (const slug of slugs) {
    const entry = sitemap.match(
      new RegExp(`<url>[\\s\\S]*?<loc>https:\\/\\/www\\.lamplitlabs\\.com\\/products\\/${slug}<\\/loc>[\\s\\S]*?<\\/url>`),
    );
    assert.ok(entry, `sitemap must have a <url> entry for /products/${slug}`);
    assert.match(entry[0], /<lastmod>[^<]+<\/lastmod>/, `sitemap entry for /products/${slug} must carry a <lastmod>`);
  }
});

// /terms and /privacy are the two addresses the shared Stripe account shows to
// every app's buyers (docs/features/company-legal-pages.md), so each must name
// every catalogue product exactly once, with that product's own legal links.
test("static export (out/) /terms and /privacy each list every product exactly once", skipWithoutOut, () => {
  const names = [...siteData.matchAll(/^\s*name:\s*"([^"]+)",\s*\n\s*title:/gm)].map((m) => m[1]);
  assert.equal(names.length, slugs.length, "every product needs a name");
  for (const file of ["terms.html", "privacy.html"]) {
    const html = readFileSync(resolve(root, "out", file), "utf8");
    const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
    const items = [...main.matchAll(/data-testid="product-legal" data-slug="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(items, slugs, `${file} must list every product once, in catalogue order`);
    slugs.forEach((slug, i) => {
      const linkTo = main.split(`href="/products/${slug}"`).length - 1;
      assert.equal(linkTo, 1, `${file} must link /products/${slug} exactly once`);
      const nameCount = main.split(`>${names[i].replace(/&/g, "&amp;")}</a>`).length - 1;
      assert.equal(nameCount, 1, `${file} must name ${names[i]} exactly once`);
    });
  }
  const terms = readFileSync(resolve(root, "out", "terms.html"), "utf8");
  assert.match(terms, /Am Potekamp 22/, "/terms must name the company's address");
  assert.match(terms, /mailto:hello@lamplitlabs\.com/, "/terms must give the contact address");
  assert.match(terms, /href="https:\/\/eszett\.lamplitlabs\.com\/terms"/, "/terms must link Eszett's own terms");
  assert.match(terms, /No terms of its own/, "/terms must say so when an app has no terms of its own");
  const privacy = readFileSync(resolve(root, "out", "privacy.html"), "utf8");
  assert.match(privacy, /Plausible/, "/privacy still says what the website itself collects");
  assert.match(privacy, /href="https:\/\/eszett\.lamplitlabs\.com\/privacy"/, "/privacy must link Eszett's own policy");
  for (const file of ["index.html", "terms.html", "privacy.html"]) {
    const html = readFileSync(resolve(root, "out", file), "utf8");
    const footer = html.slice(html.lastIndexOf("<footer"));
    assert.match(footer, /href="\/terms"/, `${file} footer must link /terms`);
    assert.match(footer, /href="\/privacy"/, `${file} footer must link /privacy`);
  }
});

// A buyer reading about one product finds that product's own terms, privacy,
// refund and legal notice pages on its page, not only in the list on /terms.
test("static export (out/) every product page links exactly its own legal pages", skipWithoutOut, async () => {
  const { outputText } = ts.transpileModule(siteData, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  const { productLegalLinks } = await import(
    `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
  );
  const labels = { terms: "Terms", privacy: "Privacy policy", refund: "Refund policy", legalNotice: "Legal notice" };
  for (const slug of slugs) {
    const html = readFileSync(resolve(root, "out", "products", `${slug}.html`), "utf8");
    const nav = html.match(/<nav[^>]*data-testid="product-legal-links"[\s\S]*?<\/nav>/)?.[0] ?? "";
    const shown = [...nav.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => [m[2], m[1]]);
    const links = productLegalLinks(slug);
    const expected = Object.keys(labels).filter((kind) => links[kind]).map((kind) => [labels[kind], links[kind]]);
    assert.deepEqual(shown, expected, `/products/${slug} must link its own legal pages and no others`);
    assert.equal(nav !== "", expected.length > 0, `/products/${slug} must not show an empty legal list`);
  }
});

// app/robots.ts generates robots.txt from app/sitemap.ts's siteUrl so crawlers get
// an explicit allow rule and sitemap pointer; a static public/robots.txt must not shadow it.
test("static export (out/) robots.txt allows crawling and points at the sitemap", skipWithoutOut, () => {
  assert.ok(!existsSync(resolve(root, "public", "robots.txt")), "public/robots.txt must not exist; app/robots.ts generates it");
  const robots = readFileSync(resolve(root, "out", "robots.txt"), "utf8");
  assert.match(robots, /^User-Agent: \*$/mi, "robots.txt must address all crawlers");
  assert.match(robots, /^Allow: \/$/m, "robots.txt must allow crawling the site");
  assert.match(robots, /^Sitemap: https:\/\/www\.lamplitlabs\.com\/sitemap\.xml$/m, "robots.txt must point at the sitemap");
});

test("static export (out/) has HTML for each route and no dangling local assets", skipWithoutOut, () => {
  const out = resolve(root, "out");
  for (const route of routes) {
    const html = route === "/" ? "index.html" : `${route.slice(1)}.html`;
    const alt = route === "/" ? null : `${route.slice(1)}/index.html`;
    assert.ok(existsSync(join(out, html)) || (alt && existsSync(join(out, alt))), `no exported page for ${route}`);
    const page = readFileSync(existsSync(join(out, html)) ? join(out, html) : join(out, alt), "utf8");
    for (const m of page.matchAll(/(?:src|href)="(\/[^"?#]+)"/g)) {
      const ref = decodeURIComponent(m[1]);
      if (routes.includes(ref.replace(/\/$/, "") || "/")) continue;
      const candidates = [ref.slice(1), `${ref.slice(1)}.html`, `${ref.slice(1)}/index.html`];
      assert.ok(candidates.some((c) => existsSync(join(out, c))), `${route} references missing ${ref}`);
    }
  }
});

// Structured data: search engines pick up the Product schema (ProductJsonLd in
// app/products/[slug]/page.tsx) from application/ld+json script blocks. Each
// exported product page must carry at least one; a regression that strips it
// (removed component, changed script type) would silently drop rich results.
test("static export (out/) every product page contains an application/ld+json script block", skipWithoutOut, () => {
  const out = resolve(root, "out");
  for (const slug of slugs) {
    const flat = join(out, "products", `${slug}.html`);
    const nested = join(out, "products", slug, "index.html");
    assert.ok(existsSync(flat) || existsSync(nested), `no exported page for /products/${slug}`);
    const page = readFileSync(existsSync(flat) ? flat : nested, "utf8");
    assert.match(
      page,
      /<script type="application\/ld\+json">/,
      `/products/${slug} must render an application/ld+json script block (ProductJsonLd)`,
    );
  }
});

// Structured data platform (docs/features/eszett-product-entry.md, "Structured
// Data Platform"): the SoftwareApplication `operatingSystem` follows the
// product's real platform (`Product.operatingSystem` in lib/site-data.ts,
// default "Web"). Eszett is an Android app, so its page must not tell search
// engines and link previews it is a web app; a web product keeps "Web". The
// per-page ProductJsonLd block is the one carrying `image`; the site-wide list
// from app/layout.tsx names the same product and must agree with it.
test("static export (out/) product JSON-LD operatingSystem is Android for Eszett and Web for a web product", skipWithoutOut, () => {
  const out = resolve(root, "out");
  const appsOn = (slug) => {
    const flat = join(out, "products", `${slug}.html`);
    const nested = join(out, "products", slug, "index.html");
    assert.ok(existsSync(flat) || existsSync(nested), `no exported page for /products/${slug}`);
    const page = readFileSync(existsSync(flat) ? flat : nested, "utf8");
    return [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map((m) => JSON.parse(m[1]))
      .filter((item) => item["@type"] === "SoftwareApplication");
  };
  for (const [slug, expected] of [["eszett", "Android"], ["light", "Web"]]) {
    const apps = appsOn(slug);
    const own = apps.filter((item) => "image" in item);
    assert.equal(own.length, 1, `/products/${slug} must render exactly one per-page SoftwareApplication block`);
    assert.equal(
      own[0].operatingSystem,
      expected,
      `/products/${slug} JSON-LD operatingSystem must be "${expected}"`,
    );
    const same = apps.filter((item) => item.name === own[0].name);
    assert.ok(same.length >= 2, `/products/${slug}: site-wide product JSON-LD must also name "${own[0].name}"`);
    for (const item of same) {
      assert.equal(
        item.operatingSystem,
        expected,
        `/products/${slug}: every JSON-LD block for "${own[0].name}" must say operatingSystem "${expected}"`,
      );
    }
  }
});

// Hive (docs/features/hive-product-entry.md): the product is named Hive and
// its website is hivefleet.dev. The exported page and the homepage card must
// say "Hive", send the visitor to hivefleet.dev, and describe an installed
// binary for macOS and Linux to search engines, not a web app.
test("static export (out/) Hive has a product page and a homepage card that lead to hivefleet.dev", skipWithoutOut, () => {
  const out = resolve(root, "out");
  const file = [join(out, "products", "hive.html"), join(out, "products", "hive", "index.html")].find((f) => existsSync(f));
  assert.ok(file, "no exported page for /products/hive");
  const page = readFileSync(file, "utf8");
  assert.match(page, /<h1[^>]*>Hive<\/h1>/, "/products/hive must be headed with the product's name, Hive");
  assert.match(page, /<link rel="canonical" href="https:\/\/www\.lamplitlabs\.com\/products\/hive"/, "/products/hive is its own canonical URL");

  const apps = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((m) => JSON.parse(m[1]))
    .filter((item) => item["@type"] === "SoftwareApplication" && item.name === "Hive");
  assert.equal(apps.length, 2, "/products/hive carries the per-page and the site-wide JSON-LD block for Hive");
  for (const app of apps) {
    assert.equal(app.url, "https://hivefleet.dev");
    assert.equal(app.operatingSystem, "macOS, Linux");
    assert.equal(app.creativeWorkStatus, "Published");
  }
  assert.equal(apps.filter((app) => app.image === "https://www.lamplitlabs.com/covers/hive.svg").length, 1, "the per-page block shows the Hive cover");

  // A Live product's buttons leave for its own site, in a new tab.
  const visits = [...page.matchAll(/<a\b[^>]*href="https:\/\/hivefleet\.dev"[^>]*>/g)].map((m) => m[0]);
  assert.ok(visits.length >= 3, `/products/hive needs its nav, hero and bottom buttons to open hivefleet.dev, found ${visits.length}`);
  for (const link of visits) {
    assert.match(link, /target="_blank"/, "a link to hivefleet.dev opens in a new tab");
    assert.match(link, /rel="noopener noreferrer"/, "a link to hivefleet.dev must not hand over the opener");
  }
  assert.doesNotMatch(page.replace(/hivefleet\.dev/gi, ""), /hive\s*fleet/i, "/products/hive must not call the product Hivefleet");

  // The full cover stays on the product page, with a compact icon on the homepage.
  assert.match(page, /<img\b[^>]*src="\/covers\/hive\.svg"/, "the Hive page shows the Hive cover");
  const home = readFileSync(resolve(out, "index.html"), "utf8");
  const card = home
    .split(/(?=<[a-z]+ class="[^"]*\bproduct-grid_card__)/)
    .slice(1)
    .find((c) => /product-grid_name__[^"]*"[^>]*>Hive</.test(c));
  assert.ok(card, "the homepage product grid must have a Hive card");
  assert.match(card, /product-grid_status__[^"]*"[^>]*>(?:<[^>]+><\/[^>]+>)?Live</, "the Hive card carries the Live badge");
  assert.match(card, /<svg\b[^>]*class="lucide lucide-box"/, "the Hive card shows its box icon");
  assert.match(card, /<a\b[^>]*href="https:\/\/hivefleet\.dev"[^>]*aria-label="Visit site: Hive"|<a\b[^>]*aria-label="Visit site: Hive"[^>]*href="https:\/\/hivefleet\.dev"/, 'the Hive card\'s "Visit site" opens hivefleet.dev');
  assert.match(card, /href="\/products\/hive"/, "the Hive card links to its page on this site");
});

// Amistio (docs/features/amistio-product-entry.md): its page and homepage card
// lead to www.amistio.com, and no exported page calls it an agent builder or
// gives it a price or an app.
test("static export (out/) Amistio has a product page and a homepage card that lead to www.amistio.com", skipWithoutOut, () => {
  const out = resolve(root, "out");
  const file = [join(out, "products", "amistio.html"), join(out, "products", "amistio", "index.html")].find((f) => existsSync(f));
  assert.ok(file, "no exported page for /products/amistio");
  const page = readFileSync(file, "utf8");
  assert.match(page, /<h1[^>]*>Amistio<\/h1>/, "/products/amistio must be headed with the product's name");
  assert.ok(/<a\b[^>]*href="https:\/\/www\.amistio\.com"/.test(page), "/products/amistio must link https://www.amistio.com");

  const home = readFileSync(resolve(out, "index.html"), "utf8");
  const card = home
    .split(/(?=<[a-z]+ class="[^"]*\bproduct-grid_card__)/)
    .slice(1)
    .find((c) => /product-grid_name__[^"]*"[^>]*>Amistio</.test(c));
  assert.ok(card, "the homepage product grid must have an Amistio card");
  assert.match(card, /product-grid_status__[^"]*"[^>]*>(?:<[^>]+><\/[^>]+>)?Live</, "the Amistio card carries the Live badge");
  assert.match(page, /<img\b[^>]*src="\/covers\/amistio\.svg"/, "the Amistio page shows the Amistio cover");
  assert.match(card, /<svg\b[^>]*class="lucide lucide-heart"/, "the Amistio card shows its heart icon");
  assert.match(card, /href="\/products\/amistio"/, "the Amistio card links to its page on this site");

  // Every exported page: where Amistio is named, it is not an agent builder
  // and it has no price or app.
  const pages = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name.endsWith(".html")) pages.push(path);
    }
  };
  walk(out);
  for (const path of pages) {
    const text = readFileSync(path, "utf8").replace(/<script\b[^>]*>[\s\S]*?<\/script[^>]*>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    for (const m of text.matchAll(/[^.]*Amistio[^.]*\./g)) {
      assert.doesNotMatch(m[0], /agent builder|visual AI/i, `${path}: "${m[0].trim()}" calls Amistio an agent builder`);
      assert.doesNotMatch(m[0], /[€$£]\s?\d|\bprice|\bApp Store|\bGoogle Play|\biPhone app/i, `${path}: "${m[0].trim()}" gives Amistio a price or an app`);
    }
  }
});

// Accessibility: keyboard and screen-reader users must be able to bypass the
// repeated header/nav links. Every exported route renders a "Skip to content"
// anchor (first focusable element) that targets <main id="main-content">.
test("static export (out/) every route has a skip link targeting main#main-content", skipWithoutOut, () => {
  const out = resolve(root, "out");
  // The 404 page (out/404.html) is served for every unknown URL and must not
  // leave the skip link as a dead anchor, so it is checked alongside the routes.
  const pages = [...routes.map((route) => {
    const html = route === "/" ? "index.html" : `${route.slice(1)}.html`;
    const alt = route === "/" ? null : `${route.slice(1)}/index.html`;
    return [route, existsSync(join(out, html)) ? join(out, html) : join(out, alt)];
  }), ["/404 (out/404.html)", join(out, "404.html")]];
  for (const [route, file] of pages) {
    const page = readFileSync(file, "utf8");
    assert.match(page, /<a href="#main-content"[^>]*>Skip to content<\/a>/, `${route} must render a skip link`);
    assert.match(page, /<main[^>]*\bid="main-content"/, `${route} must have <main id="main-content">`);
    const skipIdx = page.search(/<a href="#main-content"/);
    const firstLink = page.search(/<(?:a|button)[\s>]/);
    assert.equal(skipIdx, firstLink, `${route}: skip link must be the first focusable element in the body`);
  }
});

// Product grid: every card in the exported home page renders exactly one
// status badge. Guards the user-facing regression where a product ships with
// no status (badge missing) or the badge is rendered twice (duplicate).
test("static export (out/) home page renders exactly one status badge per product card", skipWithoutOut, () => {
  const html = readFileSync(resolve(root, "out", "index.html"), "utf8");
  // Cards are the wrappers carrying the product-grid `card` class.
  const cards = html.split(/(?=<[a-z]+ class="[^"]*\bproduct-grid_card__)/).slice(1);
  assert.equal(cards.length, slugs.length, `expected ${slugs.length} product cards, found ${cards.length}`);
  for (const card of cards) {
    const name = card.match(/product-grid_name__[^"]*"[^>]*>([^<]+)</)?.[1] ?? "(unknown product)";
    const badges = card.match(/class="product-grid_status__[^"]*"/g) ?? [];
    assert.equal(badges.length, 1, `${name} renders ${badges.length} status badges (expected exactly 1)`);
  }
});

// Tags remain searchable data. Each unfinished product has its own progress
// link; a generic AI link would be misleading for the rest of the catalogue.
test("static export (out/) product grid has no featured badges, tag chips or generic development link", skipWithoutOut, () => {
  const grid = read("out/index.html").match(/<section\b[^>]*id="products"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(grid, "expected the products section");
  assert.doesNotMatch(grid, /product-grid_featured(?:Badge)?__|>\s*Featured\s*</);
  assert.doesNotMatch(grid, /product-grid_tags?__|data-testid="product-tag"|aria-label="Show products tagged /);
  assert.doesNotMatch(grid, /href="\/?#ai"|in-development-whats-next|See what(?:['’]|&apos;|&#x27;|&#39;)s next/i);
});

// Product-card details CTA, asserted on the rendered export rather than on
// source text. In-development cards link only to progress. Live cards
// carry a "Learn more" details link as well as an external "Visit site".
test("static export (out/) home page renders a 'Learn more' details CTA on every live product card only", skipWithoutOut, () => {
  const html = readFileSync(resolve(root, "out", "index.html"), "utf8");
  const cards = html.split(/(?=<[a-z]+ class="[^"]*\bproduct-grid_card__)/).slice(1);
  assert.equal(cards.length, slugs.length, `expected ${slugs.length} product cards, found ${cards.length}`);
  let live = 0;
  for (const card of cards) {
    const name = card.match(/product-grid_name__[^"]*"[^>]*>([^<]+)</)?.[1] ?? "(unknown product)";
    const inDevelopment = /product-grid_status__[^"]*"[^>]*>(?:<[^>]*>)*\s*In development/.test(card);
    const details = card.match(/<a href="\/products\/([^"]+)" aria-label="([^"]+)"[^>]*>([^<]*)</g) ?? [];
    if (inDevelopment) {
      // The only action goes to the product's own progress page.
      const progress = card.match(/<a href="\/products\/([^"]+)"[^>]*data-testid="coming-soon-see-progress"[^>]*>([^<]*)</g) ?? [];
      assert.equal(progress.length, 1, `${name} is In development but renders ${progress.length} 'See progress' links (expected exactly 1)`);
      const [, pSlug, pCopy] = progress[0].match(/<a href="\/products\/([^"]+)"[^>]*>([^<]*)</);
      assert.ok(slugs.includes(pSlug), `${name} See progress link points at unknown slug ${pSlug}`);
      assert.equal(pCopy.trim(), "See progress");
      assert.ok(progress[0].includes(`aria-label="See progress: ${name}"`), "aria-label must reuse the visible CTA copy");
      continue;
    }
    live += 1;
    assert.equal(details.length, 1, `${name} renders ${details.length} details CTAs (expected exactly 1)`);
    const [, slug, label, copy] = details[0].match(/<a href="\/products\/([^"]+)" aria-label="([^"]+)"[^>]*>([^<]*)</);
    assert.ok(slugs.includes(slug), `${name} details CTA points at unknown slug ${slug}`);
    assert.equal(copy.trim(), "Learn more");
    assert.equal(label, `Learn more: ${name}`, "aria-label must reuse the visible CTA copy");
  }
  assert.ok(live > 0, "expected at least one live product card");
});

// Source-level guard for the product-card "See progress" CTA (no build
// needed). The copy may only ever be reached through the isInDevelopment
// ternary, isInDevelopment must come from isProductInDevelopment(product),
// and that helper must be a strict equality on "In development" - so no
// product whose status contains "Live" can ever render "See progress".
test("product grid gates 'See progress' strictly on an In-development status, never on a Live product", () => {
  const grid = read("components/product-grid.tsx");
  const total = (grid.match(/See progress/g) ?? []).length;
  const gated = (grid.match(/isInDevelopment \? "See progress"/g) ?? []).length;
  assert.equal(total, gated, "'See progress' must only appear behind the isInDevelopment ternary");
  assert.match(grid, /const isInDevelopment = isProductInDevelopment\(product\);/);
  const helper = siteData.match(/export function isProductInDevelopment\([\s\S]*?\n\}/)?.[0];
  assert.ok(helper, "expected isProductInDevelopment in lib/site-data.ts");
  const literal = helper.match(/product\.status === "([^"]+)"/)?.[1];
  assert.equal(literal, "In development", "isProductInDevelopment must be a strict equality on the status literal");
  const statuses = [...siteData.matchAll(/^\s*status:\s*"([^"]+)"/gm)].map((m) => m[1]);
  assert.equal(statuses.length, slugs.length, "every product needs a status");
  const inDevelopment = (status) => status === literal;
  for (const status of statuses) {
    if (status.includes("Live")) {
      assert.equal(inDevelopment(status), false, `Live status "${status}" would render 'See progress'`);
    }
  }
  assert.ok(statuses.some((s) => s.includes("Live")), "expected at least one Live product to exercise the guard");
});

// PDP hero CTA copy per status. A live product's hero button leaves for the
// product's site; an in-development one only scrolls to #about on the same
// page, so it must not say "Visit" (that is the separate website button).
test("product page hero CTA copy is distinct per status and names where it goes", () => {
  const page = read("app/products/[slug]/page.tsx");
  const hero = page.match(
    /trackingContext="product_page_hero_cta"[\s\S]*?\{isInDevelopment\s*\?\s*`([^`]+)`\s*:\s*"([^"]+)"\}/
  );
  assert.ok(hero, "expected a status-branched hero CTA in app/products/[slug]/page.tsx");
  const [, inDevelopment, live] = hero;
  assert.equal(inDevelopment, "About ${product.name}");
  assert.equal(live, "Get started");
  assert.notEqual(inDevelopment, live, "hero CTA copy must differ per status");
});

// Source-level gate (juniper-5): while a product is In development its page
// CTAs must stay on-page (#about) instead of linking out to the product's
// not-yet-public url. Guards the ctaHref branch directly so a regression is
// caught even without a fresh static export.
test("product page uses #about as ctaHref while the product is in development", () => {
  const page = read("app/products/[slug]/page.tsx");
  assert.match(
    page,
    /const isInDevelopment = isProductInDevelopment\(product\);/,
    "expected isInDevelopment derived from isProductInDevelopment(product)"
  );
  const cta = page.match(/const ctaHref = isInDevelopment\s*\?\s*"([^"]+)"\s*:\s*product\.url;/);
  assert.ok(cta, "expected ctaHref to branch on isInDevelopment in app/products/[slug]/page.tsx");
  assert.equal(cta[1], "#about", "in-development CTAs must anchor to #about, not the product url");
  const hrefs = page.match(/href=\{ctaHref\}/g) ?? [];
  assert.ok(hrefs.length >= 1, "expected at least one CTA to use href={ctaHref}");
});

// Source-level gate (nimbus-2): the in-development CTAs anchor to #about on
// the same page, so they must not carry an "opens externally" icon
// (ExternalLink / ArrowUpRight). The icon is decorative and hidden from AT.
test("product page CTAs swap the external-link icon for an in-page icon while in development", () => {
  const page = read("app/products/[slug]/page.tsx");
  const cta = page.match(/const CtaIcon = isInDevelopment\s*\?\s*(\w+)\s*:\s*ArrowUpRight;/);
  assert.ok(cta, "expected CtaIcon to branch on isInDevelopment in app/products/[slug]/page.tsx");
  assert.notEqual(cta[1], "ArrowUpRight", "in-development CTA icon must not be ArrowUpRight");
  const nav = page.match(/const NavCtaIcon = isInDevelopment\s*\?\s*(\w+)\s*:\s*ExternalLink;/);
  assert.ok(nav, "expected NavCtaIcon to branch on isInDevelopment");
  assert.notEqual(nav[1], "ExternalLink", "in-development nav CTA icon must not be ExternalLink");
  assert.equal(cta[1], nav[1], "nav and bottom/hero CTAs should share the in-page icon");
  assert.doesNotMatch(page, /<(ExternalLink|ArrowUpRight) className/, "icons must be rendered via the status-branched components");
  const icons = page.match(/<(?:Nav)?CtaIcon aria-hidden="true"/g) ?? [];
  assert.equal(icons.length, 3, "nav, hero and bottom CTA icons must be aria-hidden");
});

// Explicit pairing per product (granite): the icon and the href are two
// separate ternaries on isInDevelopment, so a future edit could leave them
// mismatched (e.g. an ArrowDown icon on an external product.url link). Resolve
// both for every product in site-data and assert the pair: In development ->
// ArrowDown + "#about"; any other status -> ArrowUpRight + product.url. Both
// branches must be exercised by at least one real product.
test("product page icon and ctaHref pair up per product status for every product in site-data", () => {
  const page = read("app/products/[slug]/page.tsx");
  const helper = siteData.match(/export function isProductInDevelopment\([\s\S]*?\n\}/)?.[0];
  const literal = helper?.match(/product\.status === "([^"]+)"/)?.[1];
  assert.equal(literal, "In development", "isProductInDevelopment must be a strict equality on the status literal");
  const href = page.match(/const ctaHref = isInDevelopment\s*\?\s*"([^"]+)"\s*:\s*(product\.url);/);
  assert.ok(href, "expected ctaHref to branch on isInDevelopment between a literal and product.url");
  const icon = page.match(/const CtaIcon = isInDevelopment\s*\?\s*(\w+)\s*:\s*(\w+);/);
  assert.ok(icon, "expected CtaIcon to branch on isInDevelopment between two icon components");
  const resolve = (product) => {
    const isInDevelopment = product.status === literal;
    return {
      ctaHref: isInDevelopment ? href[1] : product.url,
      CtaIcon: isInDevelopment ? icon[1] : icon[2],
    };
  };
  const productsBlock = siteData.match(/export const products[^=]*=\s*\[([\s\S]*?)\n\];/)?.[1];
  assert.ok(productsBlock, "expected a products array in lib/site-data.ts");
  const products = productsBlock
    .split(/\n\s*\{\s*\n\s*slug:/)
    .slice(1)
    .map((chunk) => ({
      slug: chunk.match(/^\s*"([^"]+)"/)?.[1],
      url: chunk.match(/^\s*url:\s*"([^"]+)"/m)?.[1],
      status: chunk.match(/^\s*status:\s*"([^"]+)"/m)?.[1],
    }));
  assert.equal(products.length, slugs.length, "every product must be parsed");
  let inDev = 0;
  let live = 0;
  for (const product of products) {
    assert.ok(product.url && product.status, `product ${product.slug} needs url and status`);
    const { ctaHref, CtaIcon } = resolve(product);
    if (product.status === "In development") {
      inDev += 1;
      assert.equal(CtaIcon, "ArrowDown", `${product.slug}: in-development CTA icon must be ArrowDown`);
      assert.equal(ctaHref, "#about", `${product.slug}: in-development CTA href must be #about`);
    } else {
      live += 1;
      assert.equal(CtaIcon, "ArrowUpRight", `${product.slug}: ${product.status} CTA icon must be ArrowUpRight`);
      assert.equal(ctaHref, product.url, `${product.slug}: ${product.status} CTA href must be the product url`);
    }
    // The pairing itself: an in-page arrow never sits on an external href and vice versa.
    assert.equal(CtaIcon === "ArrowDown", ctaHref === "#about", `${product.slug}: icon/href pairing mismatch (${CtaIcon} with ${ctaHref})`);
  }
  assert.ok(inDev >= 1, "expected at least one In development product to exercise the #about branch");
  assert.ok(live >= 1, "expected at least one Live product to exercise the product.url branch");
});

// Whole-page guard (kestrel-10): while Forge is In development its
// not-yet-public domain must not appear as an <a href> anywhere on the home
// page - footer, product grid or any future component. Once Forge is Live
// the page must link out to it at least once.
test("static export (out/) home page has zero ai.lamplitlabs.com hrefs while Forge is in development", skipWithoutOut, () => {
  const light = siteData.match(/slug:\s*"light"[\s\S]*?status:\s*"([^"]+)"/)?.[1];
  assert.ok(light, "expected a status for the light product");
  const html = readFileSync(resolve(root, "out", "index.html"), "utf8");
  const hrefs = html.match(/href="https:\/\/ai\.lamplitlabs\.com[^"]*"/g) ?? [];
  if (light === "In development") {
    assert.equal(hrefs.length, 0, `home page links to ai.lamplitlabs.com ${hrefs.length} time(s) while Forge is in development: ${hrefs.join(", ")}`);
  } else {
    assert.ok(hrefs.length >= 1, "live Forge should be linked from the home page");
  }
});


// Product-page guard (ember-5): while Forge is In development its own
// /products/light page (hero CTA, feature links, canonical/OG url) must not
// link to the not-yet-public ai.lamplitlabs.com. Once Forge is Live the page
// must link out to it at least once.
test("static export (out/) /products/light page has zero ai.lamplitlabs.com hrefs while Forge is in development", skipWithoutOut, () => {
  const light = siteData.match(/slug:\s*"light"[\s\S]*?status:\s*"([^"]+)"/)?.[1];
  assert.ok(light, "expected a status for the light product");
  const html = readFileSync(resolve(root, "out", "products", "light.html"), "utf8");
  const hrefs = html.match(/href="https:\/\/ai\.lamplitlabs\.com[^"]*"/g) ?? [];
  if (light === "In development") {
    assert.equal(hrefs.length, 0, `/products/light links to ai.lamplitlabs.com ${hrefs.length} time(s) while Forge is in development: ${hrefs.join(", ")}`);
  } else {
    assert.ok(hrefs.length >= 1, "live Forge should link out from its product page");
  }
});

// Whole-page guard (ember-6): the href-only checks above miss JSON-LD
// (`url`/`sameAs`), canonical/og:url meta, and any trackingUrl string that
// the product page renders as text or attributes. While Forge is
// In development the exported /products/light page must not mention
// ai.lamplitlabs.com anywhere. Once Forge is Live it must mention it.
test("static export (out/) /products/light page has zero ai.lamplitlabs.com mentions anywhere (JSON-LD, meta, text) while Forge is in development", skipWithoutOut, () => {
  const light = siteData.match(/slug:\s*"light"[\s\S]*?status:\s*"([^"]+)"/)?.[1];
  assert.ok(light, "expected a status for the light product");
  const html = readFileSync(resolve(root, "out", "products", "light.html"), "utf8");
  const mentions = html.match(/ai\.lamplitlabs\.com/g) ?? [];
  if (light === "In development") {
    assert.equal(mentions.length, 0, `/products/light mentions ai.lamplitlabs.com ${mentions.length} time(s) (whole page, incl. JSON-LD/meta) while Forge is in development`);
  } else {
    assert.ok(mentions.length >= 1, "live Forge product page should mention ai.lamplitlabs.com");
  }
});

// Footer Products list: an in-development product must not link out to its
// not-yet-public domain from every page; it links to its internal
// /products/<slug> page instead. Guards ai.lamplitlabs.com leaking as a footer
// <a href> while Forge is In development.
test("static export (out/) footer Products list has no ai.lamplitlabs.com href while Forge is in development", skipWithoutOut, () => {
  const light = siteData.match(/slug:\s*"light"[\s\S]*?status:\s*"([^"]+)"/)?.[1];
  assert.ok(light, "expected a status for the light product");
  const html = readFileSync(resolve(root, "out", "index.html"), "utf8");
  const footer = html.slice(html.indexOf("<footer"), html.indexOf("</footer>"));
  assert.ok(footer.includes("Products"), "expected a Products list in the footer");
  const hrefs = footer.match(/href="https:\/\/ai\.lamplitlabs\.com[^"]*"/g) ?? [];
  if (light === "In development") {
    assert.equal(hrefs.length, 0, `footer links to ai.lamplitlabs.com ${hrefs.length} time(s) while Forge is in development`);
    assert.ok(footer.includes('href="/products/light"'), "footer should link to the internal /products/light page");
  } else {
    assert.ok(hrefs.length >= 1, "live Forge should link out from the footer");
  }
});

// Footer text: beyond <a href>, the footer's domain line ("lamplitlabs.com ·
// ai.lamplitlabs.com") must not advertise the AI domain as plain text while
// Forge is In development; only /ai carries that copy then.
test("static export (out/) footer block contains no ai.lamplitlabs.com text while Forge is in development", skipWithoutOut, () => {
  const light = siteData.match(/slug:\s*"light"[\s\S]*?status:\s*"([^"]+)"/)?.[1];
  assert.ok(light, "expected a status for the light product");
  const html = readFileSync(resolve(root, "out", "index.html"), "utf8");
  const start = html.indexOf("<footer");
  const end = html.indexOf("</footer>");
  assert.ok(start >= 0 && end > start, "expected a <footer> block in out/index.html");
  const footer = html.slice(start, end);
  const mentions = footer.match(/ai\.lamplitlabs\.com/g) ?? [];
  if (light === "In development") {
    assert.equal(mentions.length, 0, `footer mentions ai.lamplitlabs.com ${mentions.length} time(s) while Forge is in development`);
  } else {
    assert.ok(mentions.length >= 1, "live Forge should be advertised in the footer domain line");
  }
});

// Product page (umber-4): while Forge is In development the exported
// /products/light page must not link to the not-yet-public ai.lamplitlabs.com
// anywhere - hero, nav or bottom CTAs. Once Forge is Live it must link out.
test("static export (out/) product page has zero ai.lamplitlabs.com hrefs while Forge is in development", skipWithoutOut, () => {
  const light = siteData.match(/slug:\s*"light"[\s\S]*?status:\s*"([^"]+)"/)?.[1];
  assert.ok(light, "expected a status for the light product");
  const html = readFileSync(resolve(root, "out", "products", "light.html"), "utf8");
  const hrefs = html.match(/href="https:\/\/ai\.lamplitlabs\.com[^"]*"/g) ?? [];
  if (light === "In development") {
    assert.equal(hrefs.length, 0, `product page links to ai.lamplitlabs.com ${hrefs.length} time(s) while Forge is in development: ${hrefs.join(", ")}`);
  } else {
    assert.ok(hrefs.length >= 1, "live Forge product page should link out to ai.lamplitlabs.com");
  }
});

test("static export (out/) the Forge card keeps its published /products/light route", skipWithoutOut, () => {
  const card = read("out/index.html")
    .split(/(?=<[a-z]+ class="[^"]*\bproduct-grid_card__)/)
    .slice(1)
    .find((c) => /product-grid_name__[^"]*"[^>]*>Forge</.test(c));
  assert.ok(card, "the homepage must list Forge");
  assert.match(card, /<svg\b[^>]*class="lucide lucide-anvil"/, "the Forge card shows its anvil icon");
  assert.match(card, /<a\b[^>]*href="\/products\/light"[^>]*aria-label="(?:See progress|Learn more): Forge"/);
});

test("static export (out/) /ai leads to Forge's product page, not an unavailable trial", skipWithoutOut, () => {
  const main = read("out/ai.html").match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.ok(main, "expected the AI page's main content, excluding the shared footer");
  assert.match(main, /<a\b[^>]*href="\/products\/light"[^>]*>[^<]*Forge/, "/ai must offer the Forge product page");
  const light = siteData.match(/slug:\s*"light"[\s\S]*?status:\s*"([^"]+)"/)?.[1];
  assert.ok(light, "expected a status for the light product");
  if (light === "In development") {
    const trial = /href="(?:https?:\/\/ai\.lamplitlabs\.com|\/ai|\/products\/light)?\/try[/?#"]/i;
    for (const page of ["index", "ai", "products/light"]) {
      assert.doesNotMatch(read(`out/${page}.html`), trial, `${page} must not offer Forge's trial before launch`);
    }
  }
});

// Product page guard (umber-4): while Forge is In development its own
// /products/light page must not link out to the not-yet-public
// ai.lamplitlabs.com from any CTA (hero, bottom, nav). Once Forge is Live the
// page must link out to it at least once.
test("static export (out/) product page has zero ai.lamplitlabs.com hrefs while Forge is in development", skipWithoutOut, () => {
  const light = siteData.match(/slug:\s*"light"[\s\S]*?status:\s*"([^"]+)"/)?.[1];
  assert.ok(light, "expected a status for the light product");
  const html = readFileSync(resolve(root, "out", "products", "light.html"), "utf8");
  const hrefs = html.match(/href="https:\/\/ai\.lamplitlabs\.com[^"]*"/g) ?? [];
  if (light === "In development") {
    assert.equal(hrefs.length, 0, `product page links to ai.lamplitlabs.com ${hrefs.length} time(s) while Forge is in development: ${hrefs.join(", ")}`);
  } else {
    assert.ok(hrefs.length >= 1, "live Forge should be linked from its product page");
  }
});

// CTA copy guard (aurora-2): while a product is In development, "Follow
// development" is a CTA to an on-page anchor, not a working product link. A
// visible "In development" note must sit next to every "Follow development"
// CTA so a first-time visitor doesn't read the button as a live product link.
test("static export (out/) /products/light renders an 'In development' note next to each 'Follow development' CTA while Forge is in development", skipWithoutOut, () => {
  const light = siteData.match(/slug:\s*"light"[\s\S]*?status:\s*"([^"]+)"/)?.[1];
  assert.ok(light, "expected a status for the light product");
  // Strip the inlined RSC payload (<script>self.__next_f...) so only the
  // rendered HTML is counted, not its serialized duplicate.
  const html = readFileSync(resolve(root, "out", "products", "light.html"), "utf8")
    .replace(/<script[\s\S]*?<\/script>/g, "");
  const ctas = html.match(/>Follow development</g) ?? [];
  const notes = html.match(/data-testid="product-dev-note"[^>]*>In development/g) ?? [];
  if (light === "In development") {
    assert.ok(ctas.length >= 1, "expected a Follow development CTA while Forge is in development");
    assert.equal(notes.length, ctas.length, `expected one In development note per Follow development CTA (${notes.length} notes vs ${ctas.length} CTAs)`);
    for (const idx of [...html.matchAll(/>Follow development</g)].map((m) => m.index)) {
      const before = html.slice(Math.max(0, idx - 1200), idx);
      assert.ok(/data-testid="product-dev-note"[^>]*>In development/.test(before), "each Follow development CTA must be immediately preceded by a visible In development note");
    }
    // Mobile visibility guard (meridian): the note must be visible at every
    // viewport, so no responsive-hiding class (e.g. `hidden sm:inline`) may be
    // on it - otherwise phone visitors read the CTA as a live product link.
    for (const note of html.matchAll(/data-testid="product-dev-note"[^>]*class="([^"]*)"/g)) {
      const classes = note[1].split(/\s+/);
      assert.ok(!classes.includes("hidden"), `In development note must not be hidden on small viewports (class="${note[1]}")`);
      assert.ok(!classes.some((c) => /^(sm|md|lg|xl|2xl):(inline|block|flex|inline-block)$/.test(c)), `In development note must not be viewport-gated (class="${note[1]}")`);
    }
  } else {
    assert.equal(ctas.length, 0, "live Forge should not show a Follow development CTA");
    assert.equal(notes.length, 0, "live Forge should not show an In development note");
  }
});

// Contact section (delta-2): a visitor who emails hello@lamplitlabs.com should
// know what to expect, so the exported home page must carry a visible
// response-time note next to the mailto link.
test("static export (out/) contact section shows a response-time note near the mailto link", skipWithoutOut, () => {
  const html = readFileSync(resolve(root, "out", "index.html"), "utf8");
  const start = html.indexOf('<section id="contact"');
  assert.ok(start >= 0, "expected a <section id=\"contact\"> block in out/index.html");
  const end = html.indexOf("</section>", start);
  const contact = html.slice(start, end);
  assert.ok(contact.includes("mailto:hello@lamplitlabs.com"), "contact section must link to hello@lamplitlabs.com");
  assert.match(contact, /usually reply within a few business days/, "contact section must tell visitors when to expect a reply");
});

// Contact section (tundra-2): visitors on devices without a configured mail
// client get nothing from a mailto: click, so the exported home page must offer
// a copy-to-clipboard affordance alongside the mailto link.
test("static export (out/) contact section offers a copy-to-clipboard button next to the mailto link", skipWithoutOut, () => {
  const html = readFileSync(resolve(root, "out", "index.html"), "utf8");
  const start = html.indexOf('<section id="contact"');
  assert.ok(start >= 0, "expected a <section id=\"contact\"> block in out/index.html");
  const contact = html.slice(start, html.indexOf("</section>", start));
  const mailtoAt = contact.indexOf("mailto:hello@lamplitlabs.com");
  assert.ok(mailtoAt >= 0, "contact section must link to hello@lamplitlabs.com");
  const copyAt = contact.indexOf('data-testid="contact-copy-email"');
  assert.ok(copyAt >= 0, "contact section must render a copy-email button");
  const button = contact.slice(copyAt - 200, copyAt + 400);
  assert.match(button, /<button[^>]*type="button"/, "copy affordance must be a real <button>");
  assert.match(button, /aria-label="Copy email address hello@lamplitlabs\.com"/, "copy button name must start with its visible words and name the address");
  assert.ok(Math.abs(copyAt - mailtoAt) < 1500, "copy button must sit alongside the mailto link");
});

// Notify-me (cinder-2): while a product is In development its page offers a
// mailto link so visitors can ask to be told when it ships instead of hitting
// a dead end. Once Live the link must disappear.
test("static export (out/) /products/light page offers a 'Notify me' mailto while Forge is in development", skipWithoutOut, () => {
  const light = siteData.match(/slug:\s*"light"[\s\S]*?status:\s*"([^"]+)"/)?.[1];
  assert.ok(light, "expected a status for the light product");
  const html = readFileSync(resolve(root, "out", "products", "light.html"), "utf8");
  const links = html.match(/data-testid="product-notify-me"[^>]*href="mailto:hello@lamplitlabs\.com\?subject=Notify%20me%3A%20[^"]+"/g) ?? [];
  if (light === "In development") {
    assert.equal(links.length, 1, "in-development product page should render exactly one Notify-me mailto link");
    // Plain-text fallback: users without a configured mail client must still be able to read/copy the address.
    const plain = html.match(/data-testid="product-notify-me-email"[^>]*>\(hello@lamplitlabs\.com\)<\/span>/g) ?? [];
    assert.equal(plain.length, 1, "in-development product page should render the contact email as visible plain text next to the Notify-me link");
    // Confirmation state: a mailto has no on-site "submitted" screen, so the page must say
    // what happens after sending (mail app opens; one reply at launch; no newsletter).
    const expectation = html.match(/data-testid="product-notify-me-expectation"[^>]*>([\s\S]*?)<\/p>/) ?? [];
    assert.equal(expectation.length, 2, "in-development product page should explain what happens after the Notify-me email is sent");
    const text = expectation[1].replace(/<[^>]+>/g, "");
    assert.match(text, /opens your mail app/, "expectation must say the link opens the visitor's mail app");
    assert.match(text, /reply once/, "expectation must promise a single reply at launch");
    assert.match(text, /no newsletter/, "expectation must rule out a newsletter/mailing list");
  } else {
    assert.equal(links.length, 0, "live product page should not offer a Notify-me link");
    assert.doesNotMatch(html, /data-testid="product-notify-me-expectation"/, "live product page should not render the Notify-me expectation note");
    assert.doesNotMatch(html, /data-testid="product-notify-me-email"/, "live product page should not render the Notify-me email fallback");
  }
});

// Footer section anchors (Products/AI/About/Contact) target ids that only
// exist on the home page. On the home page they must stay plain "#id" (same-
// page scroll); on every other exported route they must be "/#id" (or absent)
// so the click navigates home and scrolls instead of doing nothing.
test("static export (out/) footer section anchors are plain on the home page and /#-prefixed elsewhere", skipWithoutOut, () => {
  const anchors = ["products", "about", "contact"];
  const footerHrefs = (file) => {
    const html = readFileSync(resolve(root, "out", file), "utf8");
    const footer = html.slice(html.lastIndexOf("<footer"));
    assert.ok(footer.startsWith("<footer"), `${file} has no <footer>`);
    return [...footer.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  };
  const homeHtml = readFileSync(resolve(root, "out", "index.html"), "utf8");
  const home = footerHrefs("index.html");
  for (const id of anchors) {
    assert.ok(home.includes(`#${id}`), `home footer must link #${id}`);
    assert.ok(!home.includes(`/#${id}`), `home footer must not link /#${id}`);
    assert.match(homeHtml, new RegExp(`id="${id}"`), `home page must contain id="${id}"`);
  }
  // /privacy renders the shared <Footer>; its anchors must be home-prefixed.
  const privacy = footerHrefs("privacy.html");
  for (const id of anchors) {
    assert.ok(privacy.includes(`/#${id}`), `privacy footer must link /#${id}`);
  }
  // AI is a real page (/ai, TASK-084), linked as a route from every footer.
  assert.ok(home.includes("/ai"), "home footer must link /ai");
  assert.ok(privacy.includes("/ai"), "privacy footer must link /ai");
  assert.ok(!home.includes("#ai") && !privacy.includes("/#ai"), "footer AI link must go to /ai, not the homepage anchor");
  // No non-home page may carry a bare "#id" footer anchor (a dead click).
  const nonHome = routes.filter((r) => r !== "/").map((r) => `${r.slice(1)}.html`);
  for (const file of nonHome) {
    for (const href of footerHrefs(file)) {
      assert.ok(!anchors.includes(href.replace(/^#/, "")) || !href.startsWith("#"),
        `${file} footer links dead anchor ${href}`);
    }
  }
});

// Icon/CTA pairing guard (granite-3): app/products/[slug]/page.tsx picks the
// CTA icon from the same status that picks the href (In development -> #about
// + ArrowDown; otherwise external url + ArrowUpRight/ExternalLink). A future
// status flip that updates one side but not the other must fail here instead
// of shipping a down-arrow on an outbound link (or an outbound icon on an
// on-page anchor).
test("static export (out/) every product page CTA icon matches its href kind (#about -> arrow-down, external -> arrow-up-right/external-link)", skipWithoutOut, () => {
  for (const slug of slugs) {
    const html = readFileSync(resolve(root, "out", "products", `${slug}.html`), "utf8");
    const anchors = [...html.matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
      .filter((m) => /lucide-(arrow-down|arrow-up-right|external-link)/.test(m[2]));
    assert.ok(anchors.length >= 1, `/products/${slug}: expected at least one CTA anchor carrying a direction icon`);
    for (const [, href, inner] of anchors) {
      const down = /lucide-arrow-down/.test(inner);
      const out = /lucide-(arrow-up-right|external-link)/.test(inner);
      assert.ok(down !== out, `/products/${slug}: CTA ${href} must carry exactly one icon kind`);
      if (href.startsWith("#")) {
        assert.ok(down && !out, `/products/${slug}: on-page CTA ${href} carries an outbound icon`);
      } else {
        assert.ok(out && !down, `/products/${slug}: outbound CTA ${href} carries the on-page arrow-down icon`);
      }
    }
  }
});

// Source-level gate: the footer nav prefixes hash-only navLinks with "/" when
// not on the home page, so Products/AI/About/Contact from /privacy or
// /products/<slug> navigate home instead of being a dead "#products" scroll.
// Every non-external navLinks entry must be a bare "#anchor" so that branch is
// reachable and never double-prefixes an already-absolute path.
test("footer nav prefixes hash-only navLinks with '/' off the home page", () => {
  const src = read("components/home/footer-nav-links.tsx");
  assert.match(src, /usePathname\(\)/, "footer nav must read the current pathname");
  assert.match(src, /const onHome = pathname === "\/"/, "footer nav must define an onHome guard");
  assert.match(src, /!onHome/, "hash prefixing must be guarded by !onHome");
  assert.match(src, /link\.href\.startsWith\("#"\)/, "only hash-only hrefs may be prefixed");
  assert.match(src, /`\/\$\{link\.href\}`/, "off-home hash hrefs must be prefixed with '/'");

  const block = siteData.match(/export const navLinks: NavLink\[\] = \[([\s\S]*?)\];/);
  assert.ok(block, "lib/site-data.ts must export navLinks");
  const entries = [...block[1].matchAll(/\{[^}]*\}/g)].map((m) => m[0]);
  assert.ok(entries.length >= 4, "navLinks should list the home section anchors");
  for (const entry of entries) {
    if (/external:\s*true/.test(entry)) continue;
    const href = entry.match(/href:\s*"([^"]+)"/);
    assert.ok(href, `navLink entry has a string href: ${entry}`);
    // Either a bare hash anchor on the homepage, or an absolute top-level route
    // that exists as app/<route>/page.tsx (e.g. "/ai", docs/features/ai-route.md).
    if (href[1].startsWith("/")) {
      assert.match(href[1], /^\/[a-z-]+$/, `non-external route navLink must be a top-level path: ${href[1]}`);
      assert.ok(existsSync(resolve(root, "app", href[1].slice(1), "page.tsx")), `navLink ${href[1]} needs app${href[1]}/page.tsx`);
    } else {
      assert.match(href[1], /^#[a-z-]+$/, `non-external navLink must be a bare hash anchor or a route: ${href[1]}`);
    }
  }
});

// 404 near-miss suggestion (evolution/job-20261006t150740z-66120f): a visitor
// who mistypes a product slug (e.g. /products/fachsprachprufung -> /products/fachsprachprufungg)
// should land on a 404 that offers the product they likely meant, not a bare
// dead end. Source-level check since the page is a client component.
test("not-found page offers a near-miss product slug suggestion", () => {
  const src = read("app/not-found.tsx");
  assert.match(src, /findNearMissProduct/, "not-found page must compute a near-miss product suggestion");
  assert.match(src, /levenshtein/, "near-miss matching should be edit-distance based");
  assert.match(src, /data-testid="not-found-suggestion"/, "near-miss suggestion must be rendered when found");
  assert.match(src, /Did you mean/i, "near-miss suggestion must prompt the visitor with their likely intended product");

  // Exercise the matching logic directly against a real slug + a realistic typo.
  const match = src.match(/function levenshtein\(a, b\)[\s\S]*?\n}/) ||
    src.match(/function levenshtein\(a: string, b: string\): number \{[\s\S]*?\n}/);
  assert.ok(match, "levenshtein function body must be present");

  assert.ok(slugs.length > 0, "site-data must export at least one product slug");
  const realSlug = slugs[0];
  const typo = realSlug.length > 3 ? realSlug.slice(0, -1) + realSlug.slice(-1) + realSlug.slice(-1) : realSlug + "x";
  // Build and run the module's own threshold logic inline to confirm a
  // single-character typo falls within the allowed distance.
  function levenshtein(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) =>
      Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
    );
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
      }
    }
    return dp[a.length][b.length];
  }
  const distance = levenshtein(typo, realSlug);
  const threshold = Math.max(1, Math.floor(realSlug.length / 3));
  assert.ok(distance <= threshold, `a one-character typo of "${realSlug}" ("${typo}") should be within the near-miss threshold`);

  // Mirror the page's full acceptance rule (distance threshold + shared
  // first/last character) so the stricter cases below exercise the same
  // decision the 404 page makes, not just the raw distance.
  const nearMissRule = /distance <= threshold && sharesBoundaries/;
  assert.match(src, nearMissRule, "near-miss acceptance must combine the distance threshold with a shared-boundary guard");
  function findNearMiss(attempted) {
    let best;
    for (const slug of slugs) {
      const d = levenshtein(attempted, slug);
      if (d === 0) continue;
      const t = Math.max(1, Math.floor(slug.length / 3));
      const sharesBoundaries =
        attempted.length > 0 && attempted[0] === slug[0] && attempted[attempted.length - 1] === slug[slug.length - 1];
      if (d <= t && sharesBoundaries && (!best || d < best.distance)) best = { slug, distance: d };
    }
    return best;
  }

  // Two-character typo (one dropped letter + one doubled letter) on a longer
  // slug must still be recovered: a visitor typing /products/fachspachprufungg
  // meant fachsprachprufung.
  const longSlug = slugs.find((s) => s.length >= 9) ?? realSlug;
  // Two edits: drop the middle character and double the final one, so the
  // typo still shares the slug's first and last characters.
  const mid = Math.floor(longSlug.length / 2);
  const twoCharTypo = longSlug.slice(0, mid) + longSlug.slice(mid + 1) + longSlug.slice(-1);
  assert.notEqual(twoCharTypo, longSlug);
  assert.ok(levenshtein(twoCharTypo, longSlug) >= 2, `"${twoCharTypo}" should be at least two edits from "${longSlug}"`);
  assert.equal(findNearMiss(twoCharTypo)?.slug, longSlug, `a two-character typo of "${longSlug}" ("${twoCharTypo}") should suggest it`);

  // False-positive guard: slugs that are clearly not a typo of any product
  // must never produce a suggestion. "fachsprach" is a plausible partial URL
  // for "fachsprachprufung" but far outside its threshold; "lighter" shares a
  // first letter with "light" but fails both the threshold and the
  // last-character guard; "lights-out" and "settings" are plausible
  // unrelated URLs.
  for (const unrelated of ["settings", "pricing", "fachsprach", "lighter", "lint", "lights-out", "developer", "azure"]) {
    assert.ok(!slugs.includes(unrelated), `fixture "${unrelated}" must not be a real slug`);
    const hit = findNearMiss(unrelated);
    assert.equal(hit, undefined, `unrelated slug "${unrelated}" must not suggest "${hit?.slug}"`);
  }
  // Every real slug padded with a wholly different suffix of its own length
  // must also fail: the edit distance equals the suffix length, far above
  // length/3.
  for (const slug of slugs) {
    const unrelated = slug + "-" + "z".repeat(slug.length);
    assert.equal(findNearMiss(unrelated), undefined, `"${unrelated}" must not suggest a product`);
  }
});

// Near-miss false positives (commit 8a48c45, boundary-char guard at
// app/not-found.tsx ~45-48): the suggestion must only fire for genuine typos.
// The matcher below mirrors the module's own logic (threshold =
// max(1, floor(slug.length / 3)); attempted slug must share first and last
// character with the real slug) and runs it against the real product slugs.
// How it fails: if the guard or threshold in app/not-found.tsx were loosened,
// the source assertions below report the missing guard, and the behavioural
// cases report which unrelated slug would have been suggested.
test("not-found near-miss matcher: two-character typo and unrelated short slug", () => {
  const src = read("app/not-found.tsx");
  assert.match(src, /Math\.max\(1, Math\.floor\(slug\.length \/ 3\)\)/, "threshold must stay relative to slug length");
  assert.match(src, /attempted\[0\] === slug\[0\]/, "guard must require a shared first character");
  assert.match(src, /attempted\[attempted\.length - 1\] === slug\[slug\.length - 1\]/, "guard must require a shared last character");
  assert.match(src, /distance <= threshold && sharesBoundaries/, "match must require both the threshold and the boundary guard");

  function levenshtein(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) =>
      Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
    );
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
      }
    }
    return dp[a.length][b.length];
  }
  function findNearMiss(attempted) {
    let best;
    for (const slug of slugs) {
      const distance = levenshtein(attempted, slug);
      if (distance === 0) continue;
      const threshold = Math.max(1, Math.floor(slug.length / 3));
      const sharesBoundaries =
        attempted.length > 0 && attempted[0] === slug[0] && attempted[attempted.length - 1] === slug[slug.length - 1];
      if (distance <= threshold && sharesBoundaries && (!best || distance < best.distance)) {
        best = { slug, distance };
      }
    }
    return best;
  }

  // (1) Two-character typos: swap two interior characters (distance 2), keeping
  // the boundary characters intact. A long slug (threshold >= 2) must still be
  // corrected; a short slug (threshold 1) must NOT be, by design.
  const long = slugs.find((s) => Math.floor(s.length / 3) >= 2 && !s.includes("-"));
  assert.ok(long, "need a product slug long enough for a threshold of 2 or more");
  const longTypo = long[0] + long.slice(1, -1).replace(/^(.)(.)/, "$2$1") + long[long.length - 1];
  assert.notEqual(longTypo, long);
  assert.equal(levenshtein(longTypo, long), 2, `swap typo "${longTypo}" of "${long}" should be two edits away`);
  assert.equal(findNearMiss(longTypo)?.slug, long, `two-character typo "${longTypo}" should still suggest "${long}"`);

  const short = slugs.find((s) => Math.floor(s.length / 3) <= 1 && s.length >= 4);
  assert.ok(short, "need a short product slug with a threshold of 1");
  const shortTypo = short[0] + short.slice(1, -1).replace(/^(.)(.)/, "$2$1") + short[short.length - 1];
  assert.equal(levenshtein(shortTypo, short), 2);
  assert.equal(findNearMiss(shortTypo), undefined, `two-character typo "${shortTypo}" of short slug "${short}" is outside its threshold of 1 and must not be suggested`);

  // (2) Unrelated short slugs must never produce a suggestion.
  for (const junk of ["abc", "a", "xyz", "night", "sight", "eight", "flight", "lights", "fachsprachprufungs"]) {
    const hit = findNearMiss(junk);
    assert.equal(hit, undefined, `unrelated slug "${junk}" must not suggest a product (got ${hit?.slug})`);
  }
});

// 404 near-miss for non-product paths (evolution/job-20261010t085749z-512d5e):
// a visitor who hand-types /privcy, /privacy-policy, /prducts or /about-us
// should be offered the real static route (the privacy page or a home-page
// section anchor), not a bare dead end. The matcher below mirrors
// findNearMissStaticRoute in app/not-found.tsx and runs it against the
// static routes the page derives from lib/site-data navLinks + /privacy.
test("not-found page offers a near-miss static route suggestion", () => {
  const src = read("app/not-found.tsx");
  assert.match(src, /findNearMissStaticRoute/, "not-found page must compute a near-miss static-route suggestion");
  assert.match(src, /findNearMissProduct\(pathname\) \?\? findNearMissStaticRoute\(pathname\)/, "product typos keep priority over static-route typos");
  assert.match(src, /slug: "privacy", href: "\/privacy"/, "the privacy page must be a static-route candidate");
  assert.match(src, /navLinks[\s\S]*?\.filter\(\(link\) => !link\.external && link\.href\.startsWith\("#"\)\)/, "home-page nav anchors must be static-route candidates");
  assert.match(src, /attempted\.startsWith\(`\$\{route\.slug\}-`\)/, "an exact slug with a '-' qualifier must count as a near miss");
  assert.match(src, /route\.slug\.length >= 4/, "very short slugs must only match via the '-' qualifier form, not edit distance");
  assert.match(src, /if \(raw === route\.slug\) continue;/, "only the exact raw path is skipped, so a case-only slip (/About) still counts");
  assert.match(src, /attempted === route\.slug\s*\?\s*0/, "a case-only difference from a route slug must count as a near miss");
  assert.match(src, /href=\{nearMiss\.href\}/, "suggestion link must use the match's own href so static routes resolve");

  const anchors = [...siteData.matchAll(/\{\s*label:\s*"([^"]+)",\s*href:\s*"#([a-z-]+)"\s*\}/g)]
    .map((m) => ({ slug: m[2], href: `/#${m[2]}`, name: m[1] }));
  assert.ok(anchors.length >= 3, "site-data must expose several home-page anchor nav links");
  const pageRoutes = [...siteData.matchAll(/\{\s*label:\s*"([^"]+)",\s*href:\s*"\/([a-z-]+)"\s*\}/g)]
    .map((m) => ({ slug: m[2], href: `/${m[2]}`, name: m[1] }));
  assert.match(src, /link\.href\)\)[\s\S]*?\.map\(\(link\) => \(\{ slug: link\.href\.slice\(1\), href: link\.href, name: link\.label \}\)\)/, "nav links to real routes (/ai) must be static-route candidates");
  assert.match(src, /slug: "terms", href: "\/terms"/, "the terms page must be a static-route candidate");
  const routes = [
    { slug: "privacy", href: "/privacy", name: "Privacy Policy" },
    { slug: "terms", href: "/terms", name: "Terms" },
    ...anchors,
    ...pageRoutes,
  ];

  function levenshtein(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) =>
      Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
    );
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
      }
    }
    return dp[a.length][b.length];
  }
  function nearMissDistance(attempted, slug) {
    const distance = levenshtein(attempted, slug);
    if (distance === 0) return undefined;
    const threshold = Math.max(1, Math.floor(slug.length / 3));
    const sharesBoundaries =
      attempted.length > 0 && attempted[0] === slug[0] && attempted[attempted.length - 1] === slug[slug.length - 1];
    return distance <= threshold && sharesBoundaries ? distance : undefined;
  }
  function findStatic(pathname) {
    const match = pathname.match(/^\/([^/]+)\/?$/);
    if (!match) return undefined;
    const raw = match[1];
    const attempted = raw.toLowerCase();
    let best;
    for (const route of routes) {
      if (raw === route.slug) continue;
      const distance = attempted === route.slug
        ? 0
        : attempted.startsWith(`${route.slug}-`)
          ? 1
          : route.slug.length >= 4 ? nearMissDistance(attempted, route.slug) : undefined;
      if (distance !== undefined && (!best || distance < best.distance)) best = { ...route, distance };
    }
    return best;
  }

  // Genuine typos and common URL guesses recover to the right page.
  assert.equal(findStatic("/privcy")?.href, "/privacy");
  assert.equal(findStatic("/privacy-policy")?.href, "/privacy");
  assert.equal(findStatic("/terms-of-service")?.href, "/terms");
  assert.equal(findStatic("/tems")?.href, "/terms");
  assert.equal(findStatic("/Privcy/")?.href, "/privacy", "case and trailing slash are normalised");
  for (const route of anchors) {
    if (route.slug.length >= 4) {
      const dropped = route.slug[0] + route.slug.slice(2); // drop the second character
      assert.equal(findStatic(`/${dropped}`)?.href, route.href, `typo "/${dropped}" should suggest ${route.href}`);
    }
    assert.equal(findStatic(`/${route.slug}-us`)?.href, route.href, `"/${route.slug}-us" should suggest ${route.href}`);
  }
  assert.ok(pageRoutes.some((r) => r.href === "/ai"), "the /ai nav link must be a static-route candidate");
  assert.equal(findStatic("/ai-models")?.href, "/ai", '"/ai-models" should suggest the /ai page itself');

  // The static host is case-sensitive: /About, /AI, /CONTACT and /PRIVACY 404,
  // so a case-only slip from any route (even the short /ai) recovers to it.
  for (const route of routes) {
    const capital = route.slug[0].toUpperCase() + route.slug.slice(1);
    assert.equal(findStatic(`/${capital}`)?.href, route.href, `"/${capital}" should suggest ${route.href}`);
    assert.equal(findStatic(`/${route.slug.toUpperCase()}`)?.href, route.href, `"/${route.slug.toUpperCase()}" should suggest ${route.href}`);
  }

  // Never fire for the real routes themselves, deeper paths, or unrelated URLs.
  for (const real of routes) assert.equal(findStatic(`/${real.slug}`), undefined, `/${real.slug} is a real route`);
  assert.equal(findStatic("/products/privcy"), undefined, "nested paths are left to the product matcher");
  for (const junk of ["/", "/admin", "/login", "/pricing", "/blog", "/api", "/wp-admin", "/index.php", "/ab", "/API", "/Ab", "/night"]) {
    const hit = findStatic(junk);
    assert.equal(hit, undefined, `unrelated path "${junk}" must not suggest ${hit?.href}`);
  }
});

// Nav-markup drift: components/site-nav.tsx is the single source for the
// sticky nav on the 404 page and every /products/<slug> page. The pages pass
// different right-hand children (CTA vs. "Back home"), so the comparison
// covers the SiteNav *shell*: the <nav>/<div> wrappers and the branded
// back-home <a> link, with React's per-render SVG gradient id normalised.
// How it fails: if a page stopped using <SiteNav> and inlined its own <nav>
// (or SiteNav grew a prop that changes a class/aria-label on one page only),
// the extracted shell for that page would differ from 404.html's and the
// deepEqual below reports the first differing page by path.
test("static export (out/) 404 and product pages render an identical SiteNav shell", skipWithoutOut, () => {
  const out = resolve(root, "out");
  const productPages = slugs.map((s) =>
    existsSync(join(out, "products", `${s}.html`)) ? join(out, "products", `${s}.html`) : join(out, "products", s, "index.html"),
  );
  assert.ok(productPages.length >= 2, "need at least two product pages to compare");
  const pages = [join(out, "404.html"), ...productPages];

  const shellOf = (file) => {
    const html = readFileSync(file, "utf8");
    const nav = html.match(/<nav\b[^>]*>[\s\S]*?<\/nav>/);
    assert.ok(nav, `${file} has no <nav> element`);
    // Shell = everything up to and including the first back-home link; the
    // rest of the <div> is the page-specific children slot.
    const shell = nav[0].match(/^<nav\b[^>]*><div\b[^>]*><a\b[^>]*>[\s\S]*?<\/a>/);
    assert.ok(shell, `${file} nav does not open with the SiteNav wrapper + back-home link`);
    assert.ok(nav[0].endsWith("</div></nav>"), `${file} nav does not close the SiteNav wrapper`);
    return shell[0]
      .replace(/logo-glow-[^"()]+/g, "logo-glow-ID") // React useId differs per page
      .replace(/\s+/g, " ");
  };

  const reference = shellOf(pages[0]);
  assert.match(reference, /aria-label="Back to Lamplit Labs home"/);
  assert.match(reference, /class="sticky top-0 z-40 /);
  for (const page of pages.slice(1)) {
    assert.equal(shellOf(page), reference, `SiteNav shell in ${page} diverged from 404.html`);
  }
});

// All-pages guard (granite): the per-page checks above cover index.html and
// /products/light only, so a future page that renders the AI product (a blog
// post, a comparison page, a new section) could reintroduce the premature
// ai.lamplitlabs.com link (MEM-0474745e). Walk every exported HTML file: while
// Forge is In development no page may carry an <a href> to the
// not-yet-public domain, and every page that mentions Forge's internal route
// must do so via /products/light. Once Forge is Live at least one page links out.
test("static export (out/) no exported page has an ai.lamplitlabs.com href while Forge is in development", skipWithoutOut, () => {
  const light = siteData.match(/slug:\s*"light"[\s\S]*?status:\s*"([^"]+)"/)?.[1];
  assert.ok(light, "expected a status for the light product");
  const pages = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = resolve(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith(".html")) pages.push(p);
    }
  };
  walk(resolve(root, "out"));
  assert.ok(pages.length >= 2, "expected at least the home and /products/light pages in out/");
  const offenders = [];
  let liveLinks = 0;
  for (const page of pages) {
    const html = readFileSync(page, "utf8");
    const hrefs = html.match(/href="https:\/\/ai\.lamplitlabs\.com[^"]*"/g) ?? [];
    liveLinks += hrefs.length;
    if (hrefs.length > 0) offenders.push(`${page.slice(root.length + 1)} (${hrefs.length})`);
  }
  if (light === "In development") {
    assert.deepEqual(offenders, [], `pages link to ai.lamplitlabs.com while Forge is in development: ${offenders.join(", ")}`);
  } else {
    assert.ok(liveLinks >= 1, "live Forge should be linked from at least one exported page");
  }
});

// Dead external link fallback (evolution/job-20261010t051739z-bfa302): a live
// product's CTAs leave for an external domain this site does not control. When
// that domain is down or redirects badly the visitor must not dead-end, so
// every exported product page offers an on-site "Explore our other products"
// section linking to every other product (and never to itself).
test("static export (out/) every product page offers an on-site 'Explore our other products' fallback", skipWithoutOut, () => {
  const out = resolve(root, "out");
  for (const slug of slugs) {
    const file = [join(out, `products/${slug}.html`), join(out, `products/${slug}/index.html`)].find((f) => existsSync(f));
    assert.ok(file, `no exported page for /products/${slug}`);
    const html = readFileSync(file, "utf8");
    const section = html.match(/<section[^>]*data-testid="product-explore-others"[^>]*>([\s\S]*?)<\/section>/);
    assert.ok(section, `/products/${slug} must render the "Explore our other products" fallback section`);
    assert.match(section[1], /Explore our other products/, `/products/${slug} fallback section needs its heading`);
    const linked = [...section[1].matchAll(/<a\b[^>]*data-testid="product-explore-other-link"[^>]*>/g)]
      .map((m) => m[0].match(/href="\/products\/([^"]+)"/)?.[1])
      .filter(Boolean);
    assert.equal(linked.length, slugs.length - 1, `/products/${slug} must link to every other product, found ${linked.length}`);
    assert.ok(!linked.includes(slug), `/products/${slug} must not link to itself as an "other" product`);
    assert.deepEqual(new Set(linked), new Set(slugs.filter((s) => s !== slug)), `/products/${slug} must link exactly the other products`);
  }
});

// Hand-typed section URLs (fleet-1007, meridian-2): /products, /ai, /about and /contact are
// nav anchors on the homepage, not routes, so they 404 on the static export.
// `next.config.js` redirects are ignored with `output: "export"`, so the
// redirects live in vercel.json next to the existing `/` rewrite and must
// point each slug at its homepage section.
test("vercel.json redirects hand-typed section URLs to the homepage anchors", () => {
  const vercel = JSON.parse(read("vercel.json"));
  const redirects = Object.fromEntries((vercel.redirects ?? []).map((r) => [r.source, r]));
  const nav = read("lib/site-data.ts");
  for (const slug of ["products", "about", "contact"]) {
    assert.match(nav, new RegExp(`href:\\s*"#${slug}"`), `nav must still link to #${slug}`);
    const r = redirects[`/${slug}`];
    assert.ok(r, `vercel.json must redirect /${slug}`);
    assert.equal(r.destination, `/#${slug}`);
    assert.equal(r.permanent, true);
    assert.ok(!existsSync(resolve(root, "app", slug, "page.tsx")), `/${slug} must not also be a real route`);
  }
  // A retired product's page sends its old links to the products list
  // (docs/features/kenntnistrainer-retirement.md).
  assert.deepEqual(redirects["/products/kenntnistrainer"], {
    source: "/products/kenntnistrainer",
    destination: "/#products",
    permanent: true,
  });
  // /ai is a real page (app/ai/page.tsx, TASK-084), so a redirect to /#ai
  // would hide it on Vercel.
  assert.ok(existsSync(resolve(root, "app", "ai", "page.tsx")), "/ai must be a real route");
  assert.equal(redirects["/ai"], undefined, "vercel.json must not redirect /ai away from the /ai page");
});

// /ai serves the AI project's content (TASK-084, docs/features/ai-route.md):
// a static page built from lib/ai-models.ts, linked from the nav and the
// sitemap. Asserted on the exported HTML so a broken build, a missing card or
// a nav link that still points at the homepage anchor fails here.
test("static export (out/) /ai page lists every model with its gates and a Hugging Face link", skipWithoutOut, () => {
  const file = [join(root, "out", "ai.html"), join(root, "out", "ai", "index.html")].find((f) => existsSync(f));
  assert.ok(file, "no exported page for /ai");
  const html = readFileSync(file, "utf8");
  assert.match(html, /<h1[^>]*>AI that runs/, "/ai must render its hero heading");
  assert.match(html, /<link rel="canonical" href="https:\/\/www\.lamplitlabs\.com\/ai"/, "/ai must be its own canonical URL");

  const models = read("lib/ai-models.ts");
  const ids = [...models.matchAll(/^\s*id:\s*"([^"]+)"/gm)].map((m) => m[1]);
  const repos = [...models.matchAll(/^\s*hubRepo:\s*"([^"]+)"/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 1, "lib/ai-models.ts must list at least one model");
  const cards = html.split(/(?=<article\b[^>]*data-testid="ai-model-card")/).slice(1);
  assert.equal(cards.length, ids.length, `expected ${ids.length} model cards on /ai, found ${cards.length}`);
  cards.forEach((card, i) => {
    assert.match(card, /data-testid="ai-model-gates"[^>]*>\d+(?:<!-- -->)?\/(?:<!-- -->)?\d+(?:<!-- -->)? release gates passed/, `card ${ids[i]} must summarise its release gates`);
    assert.ok(card.includes(`href="https://huggingface.co/${repos[i]}"`), `card ${ids[i]} must link to its weights on Hugging Face`);
  });

  // The page's own nav marks AI as the current page; every page's AI link goes to /ai.
  assert.match(html, /<a[^>]*aria-current="page"[^>]*href="\/ai"|<a[^>]*href="\/ai"[^>]*aria-current="page"/, "/ai nav must mark the AI link as the current page");
  for (const page of ["index.html", "privacy.html", "404.html"]) {
    const other = readFileSync(resolve(root, "out", page), "utf8");
    assert.match(other, /<a[^>]*href="\/ai"/, `${page} must link to /ai from its nav`);
    assert.doesNotMatch(other, /href="\/#ai"/, `${page} must not send the AI nav link to the homepage anchor`);
  }
});

// A child page without its own openGraph inherits the homepage's, so a shared
// link previews as the homepage and og:url sends people there.
test("every exported page's share preview points at that page", { skip: !existsSync(resolve(root, "out")) }, () => {
  for (const route of routes) {
    const file = route === "/" ? "index.html" : `${route.slice(1)}.html`;
    const html = read(join("out", file));
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    const ogUrl = html.match(/<meta property="og:url" content="([^"]+)"/)?.[1];
    assert.ok(canonical, `${route}: no canonical link`);
    assert.equal(ogUrl, canonical, `${route}: og:url is not the canonical address`);
    if (route === "/") continue;
    const home = read(join("out", "index.html"));
    for (const name of ["og:title", "og:description", "twitter:title", "twitter:description"]) {
      const tag = new RegExp(`<meta (?:property|name)="${name}" content="([^"]+)"`);
      assert.notEqual(html.match(tag)?.[1], home.match(tag)?.[1], `${route}: ${name} is the homepage's`);
    }
  }
});

// Product pages use their own short footer. A buyer landing there needs the
// legal pages, and /privacy tells visitors to change their cookie choice with
// the footer's "Cookie settings".
test("static export (out/) product page footers link legal pages and offer cookie settings", skipWithoutOut, () => {
  for (const slug of slugs) {
    const html = read(`out/products/${slug}.html`);
    const footer = html.slice(html.lastIndexOf("<footer"));
    assert.match(footer, /href="\/privacy"/, `${slug} footer must link /privacy`);
    assert.match(footer, /href="\/terms"/, `${slug} footer must link /terms`);
    assert.match(footer, /data-testid="cookie-settings"/, `${slug} footer must offer cookie settings`);
  }
});
