// Guards tools/vercel-cli/package-lock.json, which the deploy workflow installs with
// `npm ci` on the Node of .nvmrc (24, npm 11).
//   1. npm 10 (the mise pin) drops the optional peer entries of @napi-rs/wasm-runtime
//      (@emnapi/*) when it rewrites the lockfile. npm 11's `npm ci` then fails with
//      EUSAGE "Missing: @emnapi/core@... from lock file", and no deploy runs.
//   2. tar is overridden to 8 (Dependabot #186-#195). tar 8 has no stream form of
//      extract() (`stream.pipe(tar.x({ C }))` now returns a Promise that rejects with
//      "extract needs input or file"). Only @vercel/fun's old Lambda runtimes and
//      node-pre-gyp's install/package commands use it; `vercel build` and `vercel deploy`
//      for this static export do not load tar at all (traced 2026-12-09). A move back
//      to tar 7 would bring back the advisories, so the major is pinned here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const dir = resolve(fileURLToPath(import.meta.url), "..", "..", "tools", "vercel-cli");
const lock = JSON.parse(readFileSync(resolve(dir, "package-lock.json"), "utf8"));
const manifest = JSON.parse(readFileSync(resolve(dir, "package.json"), "utf8"));
const versionOf = (name) => lock.packages[`node_modules/${name}`]?.version;

test("vercel-cli lockfile keeps the optional @emnapi peers that npm 11 `npm ci` needs", () => {
  const runtime = lock.packages["node_modules/@napi-rs/wasm-runtime"];
  assert.ok(runtime, "@napi-rs/wasm-runtime is in the lockfile");
  const peers = Object.keys(runtime.peerDependencies ?? {});
  assert.ok(peers.length > 0, "@napi-rs/wasm-runtime declares peers");
  for (const peer of peers) {
    const entry = lock.packages[`node_modules/${peer}`];
    assert.ok(entry, `${peer} has a lockfile entry`);
    assert.equal(entry.peer, true, `${peer} is marked peer`);
  }
});

test("vercel-cli overrides and lockfile agree on the patched versions", () => {
  for (const name of ["cross-spawn", "glob", "minimatch", "tar"]) {
    assert.equal(versionOf(name), manifest.overrides[name], `${name} locked at its override`);
  }
  assert.match(versionOf("tar"), /^8\./, "tar stays on major 8");
});
