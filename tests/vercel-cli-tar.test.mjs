// Guards the deploy CLI after Dependabot #186-#195 moved tools/vercel-cli to tar 8
// (tools/vercel-cli/package.json "overrides": {"tar": "8.1.3"}). tar 8 dropped Node.js
// streams and callbacks: every command returns a promise, and extract() needs `file` or
// `input`. Two packages in the vercel tree still call the tar 7 API:
//   - @vercel/fun install-node/install-python pipe a download into tar.extract(). Only
//     `vercel dev` reaches them, for the legacy nodejs<=14 / python<=3.7 runtimes.
//   - @mapbox/node-pre-gyp lib/install, package and testpackage. @vercel/nft loads only
//     its pre-binding `find`, which does not use tar.
// The deploy workflow runs `vercel pull`, `vercel build` and `vercel deploy`, none of which
// reach those calls (checked with a local `vercel build`). This test reads only the
// lockfile, so it runs without tools/vercel-cli/node_modules: when a vercel bump adds a
// new package that depends on tar, it fails, and that package must be checked against
// the tar 8 API before the bump lands.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const dir = resolve(fileURLToPath(import.meta.url), "..", "..", "tools", "vercel-cli");
const lock = JSON.parse(readFileSync(resolve(dir, "package-lock.json"), "utf8"));
const manifest = JSON.parse(readFileSync(resolve(dir, "package.json"), "utf8"));

test("tools/vercel-cli installs one tar, at the pinned major 8 release", () => {
  const copies = Object.entries(lock.packages)
    .filter(([path]) => /(^|\/)node_modules\/tar$/.test(path))
    .map(([path, entry]) => `${path}@${entry.version}`);
  assert.deepEqual(copies, [`node_modules/tar@${manifest.overrides.tar}`]);
  assert.match(manifest.overrides.tar, /^8\.\d+\.\d+$/, "tar override is an exact 8.x version");
});

test("only the reviewed packages depend on tar (they were checked against the tar 8 API)", () => {
  const dependents = Object.entries(lock.packages)
    .filter(([, entry]) => entry.dependencies && "tar" in entry.dependencies)
    .map(([path]) => path)
    .sort();
  assert.deepEqual(dependents, ["node_modules/@mapbox/node-pre-gyp", "node_modules/@vercel/fun"]);
});
