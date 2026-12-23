import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const src = readFileSync("lib/engineering-notes.ts", "utf8");

test("six engineering notes with local images and blog links", () => {
  const urls = [...src.matchAll(/url: `\$\{BLOG\}(\/posts\/[^`]+)`/g)].map((m) => m[1]);
  const images = [...src.matchAll(/image: "([^"]+)"/g)].map((m) => m[1]);
  assert.equal(urls.length, 6);
  assert.equal(new Set(urls).size, 6);
  assert.equal(images.length, 6);
  for (const img of images) assert.ok(existsSync(`public${img}`), img);
});

const home = "out/index.html";
test("homepage has the AdSense account tag once and no ad script", { skip: !existsSync(home) }, () => {
  const html = readFileSync(home, "utf8");
  const tags = html.match(/<meta name="google-adsense-account" content="ca-pub-2889277787752693"\/?>/g) ?? [];
  assert.equal(tags.length, 1);
  assert.ok(!/adsbygoogle|pagead2\.googlesyndication|doubleclick/.test(html));
  assert.ok(html.includes("Engineering notes"));
});

test("privacy page links the blog notice", { skip: !existsSync("out/privacy.html") && !existsSync("out/privacy/index.html") }, () => {
  const f = existsSync("out/privacy.html") ? "out/privacy.html" : "out/privacy/index.html";
  const html = readFileSync(f, "utf8");

  const hrefs = [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)].map((m) => m[1]);
  const hasExpectedPrivacyLink = hrefs.some((href) => {
    try {
      const u = new URL(href);
      return u.protocol === "https:" && u.hostname === "blogs.lamplitlabs.com" && u.pathname.replace(/\/+$/, "/") === "/privacy/";
    } catch {
      return false;
    }
  });

  assert.ok(hasExpectedPrivacyLink);
  assert.ok(html.includes("No advertising on this site"));
});
