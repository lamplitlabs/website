// Unit test for lib/ga-opt-out.ts: withdrawing consent after Google Analytics
// has loaded must stop it and remove its cookies.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import ts from "typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(resolve(root, file), "utf8");
const { outputText } = ts.transpileModule(read("lib/ga-opt-out.ts"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { applyGaConsent } = await import("data:text/javascript," + encodeURIComponent(outputText));

function apply(allowed, cookie) {
  const win = {};
  const writes = [];
  applyGaConsent("G-TEST", allowed, win, { cookie }, "www.example.com", (c) => writes.push(c));
  return { disabled: win["ga-disable-G-TEST"], writes };
}

test("withdrawn consent disables GA and expires its cookies on every domain level", () => {
  const { disabled, writes } = apply(false, "_ga=1; theme=dark; _ga_TEST=2");
  assert.equal(disabled, true);
  for (const name of ["_ga", "_ga_TEST"]) {
    for (const domain of ["", "; domain=.www.example.com", "; domain=.example.com"]) {
      assert.ok(writes.includes(`${name}=; Max-Age=0; path=/${domain}`), `${name}${domain}`);
    }
  }
  assert.equal(writes.length, 6);
});

test("accepted consent leaves GA on and its cookies alone", () => {
  assert.deepEqual(apply(true, "_ga=1; _ga_TEST=2"), { disabled: false, writes: [] });
});

test("another subdomain's _ga stays when this site never set its own cookie", () => {
  assert.deepEqual(apply(false, "_ga=1; _ga_OTHER=2"), { disabled: true, writes: [] });
});

test("a page that refuses document.cookie does not throw", () => {
  // A sandboxed document throws on the read; an uncaught error there took the
  // whole site to the error screen.
  const doc = {
    get cookie() {
      throw new Error("SecurityError");
    },
  };
  const win = {};
  applyGaConsent("G-TEST", false, win, doc, "www.example.com");
  assert.equal(win["ga-disable-G-TEST"], true);
});

test("the GA component applies every consent change", () => {
  assert.match(read("components/google-analytics.tsx"), /applyGaConsent\(GA_ID, accepted,/);
});
