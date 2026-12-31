// .hive/automations/site-watch.sh runs daily and is silent when all is well, so
// a script that stopped seeing dead links would look the same as a healthy site.
// Run it against a local server and check when it speaks and when it does not.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const script = resolve(fileURLToPath(import.meta.url), "..", "..", ".hive", "automations", "site-watch.sh");
const canonical = "https://www.lamplitlabs.com";

// `routes` maps a path to a status, a list of statuses (one per request, the
// last one repeats) or a page body. An unknown path is a 404.
async function watch(t, routes) {
  const seen = [];
  const server = createServer((req, res) => {
    seen.push(req.url);
    let route = routes[req.url] ?? 404;
    if (Array.isArray(route)) route = route.length > 1 ? route.shift() : route[0];
    const body = typeof route === "string" ? route.replaceAll("{base}", base) : "";
    res.writeHead(typeof route === "number" ? route : 200).end(body);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const base = `http://127.0.0.1:${server.address().port}`;
  const dir = mkdtempSync(join(tmpdir(), "site-watch-"));
  t.after(() => {
    server.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const stateFile = join(dir, "state", "broken");
  const run = (env = {}) =>
    new Promise((done, fail) => {
      execFile(
        "sh",
        [script],
        {
          env: {
            PATH: process.env.PATH,
            SITE_WATCH_URL: base,
            SITE_WATCH_CONTROL: `${base}/control`,
            SITE_WATCH_STATE: stateFile,
            SITE_WATCH_RETRY_SECONDS: "0",
            no_proxy: "127.0.0.1",
            ...env,
          },
          timeout: 30_000,
        },
        (error, stdout) => (error ? fail(error) : done(stdout.replaceAll(base, ""))),
      );
    });
  return { run, seen, stateFile };
}

// The live sitemap and pages name the canonical host; the script must read them
// from the address it was given.
const sitemap = `<urlset><url><loc>${canonical}/</loc></url><url><loc>${canonical}/ai</loc></url></urlset>`;
const healthy = () => ({
  "/control": 200,
  "/sitemap.xml": sitemap,
  "/": `<link href="{base}/preconnect"><a class="x" href="{base}/ok?a=1&amp;b=2#top">ok</a>`,
  "/ai": `<a href="${canonical}/shut-to-scripts">x</a>`,
  "/ok?a=1&b=2": 200,
  "/shut-to-scripts": 403,
});

test("a healthy site is silent, and a host that turns scripts away is not dead", async (t) => {
  const { run, seen, stateFile } = await watch(t, healthy());
  assert.equal(await run(), "");
  assert.ok(seen.includes("/ai") && seen.includes("/ok?a=1&b=2") && seen.includes("/shut-to-scripts"), seen.join(" "));
  assert.ok(!seen.includes("/preconnect"), "only <a> links are pages");
  assert.ok(!existsSync(stateFile));
});

test("dead links and pages are reported once, until the set changes", async (t) => {
  const routes = { ...healthy(), "/ok?a=1&b=2": 502 };
  const { run, stateFile } = await watch(t, routes);
  assert.match(await run(), /^502 \/ok\?a=1&b=2$/m);
  assert.equal(await run(), "", "the same break is not reported again");
  routes["/ok?a=1&b=2"] = 503;
  assert.equal(await run(), "", "another status at the same address is the same break");
  routes["/ai"] = 410;
  const second = await run();
  assert.match(second, /^410 \/ai$/m);
  assert.match(second, /^503 \/ok/m);

  Object.assign(routes, healthy());
  assert.equal(await run(), "");
  assert.ok(!existsSync(stateFile), "a recovered site forgets the alert");
  routes["/ai"] = 410;
  assert.match(await run(), /^410 \/ai$/m, "the same break after a recovery is news");
});

test("one failed answer that succeeds on the second try is not reported", async (t) => {
  const { run } = await watch(t, { ...healthy(), "/ok?a=1&b=2": [500, 200] });
  assert.equal(await run(), "");
});

test("a sitemap that is missing or empty is reported", async (t) => {
  const routes = { ...healthy(), "/sitemap.xml": 404 };
  const { run } = await watch(t, routes);
  assert.match(await run(), /^404 \/sitemap\.xml$/m);
  routes["/sitemap.xml"] = "<urlset></urlset>";
  assert.match(await run(), /\/sitemap\.xml lists no page/);
});

test("with no network the script stays silent", async (t) => {
  const { run, seen } = await watch(t, { "/sitemap.xml": 404 });
  // Port 1 refuses the connection, as every address does with the network down.
  assert.equal(await run({ SITE_WATCH_CONTROL: "http://127.0.0.1:1/" }), "");
  assert.deepEqual(seen, []);
});
