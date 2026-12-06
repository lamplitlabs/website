// Guards the deploy tooling (tools/vercel-cli, run by .github/workflows/deploy-web-vercel.yml)
// after Dependabot #177 pinned every minimatch copy there to v11 (tools/vercel-cli/package.json
// "overrides": {"minimatch": "11.0.3"}). @ts-morph/common was written for minimatch 3 and calls
// `minimatch__default.default(path, pattern)`; minimatch 9+ has no default export, so every
// ts-morph call that matches a glob throws "minimatch__default.default is not a function":
// Project#getSourceFiles(globs), Directory#getSourceFiles(globs), and addSourceFilesAtPaths on an
// in-memory or directory scope. Today no Vercel package calls those (they use Project,
// addSourceFileAtPath, Node, SyntaxKind and NodeFlags), so `vercel build` works. A Vercel bump can
// change that without any error until a deploy runs. So:
//   1. With a minimatch >= 9 resolved for @ts-morph/common, the lockfile's ts-morph consumers must
//      be exactly the ones audited below. A bump that changes one fails here until it is re-audited.
//   2. When tools/vercel-cli/node_modules is installed, no Vercel file (nor any file of our own
//      under tools/vercel-cli) may call a glob-matching ts-morph method, and the installed ts-morph
//      must behave as the lockfile analysis says.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(import.meta.url), "..", "..");
const cli = resolve(root, "tools", "vercel-cli");
const lock = JSON.parse(readFileSync(join(cli, "package-lock.json"), "utf8")).packages;

// Packages in tools/vercel-cli/package-lock.json that depend on ts-morph or @ts-morph/common,
// audited on 2026-12-06 (vercel 59.11.7, minimatch 11.0.3): none calls a glob-matching method.
// To re-audit after a bump: `npm ci --ignore-scripts` in a copy of tools/vercel-cli (or in place),
// run this test with the copy's node_modules at tools/vercel-cli/node_modules, then update this list.
const AUDITED_TS_MORPH_CONSUMERS = {
  "@vercel/backends": "7.0.2",
  "@vercel/express": "7.0.2",
  "@vercel/hono": "7.0.1",
  "@vercel/hydrogen": "8.0.1",
  "@vercel/node": "12.0.1",
  "@vercel/redwood": "9.0.1",
  "@vercel/remix-builder": "12.0.1",
  "@vercel/static-build": "9.0.1",
  "@vercel/static-config": "3.4.3",
  "ts-morph": "12.0.0",
};

// The ts-morph calls that reach minimatch: getSourceFiles with a glob argument (Project and
// Directory), addSourceFilesAtPaths (in-memory file system and Directory scope), and the
// @ts-morph/common helpers behind them.
const GLOB_CALL = /\.(?:getSourceFiles\(\s*[^)\s]|addSourceFilesAtPaths\(|matchGlobs\(|getPathMatchesPattern\()/;

// npm's lockfile lookup: the nearest node_modules/<name> walking up from the dependent's folder.
const resolveInLock = (fromKey, name) => {
  let base = fromKey;
  for (;;) {
    const key = base ? `${base}/node_modules/${name}` : `node_modules/${name}`;
    if (lock[key]) return { key, ...lock[key] };
    if (!base) return undefined;
    const cut = base.lastIndexOf("/node_modules/");
    base = cut === -1 ? "" : base.slice(0, cut);
  }
};

const tsMorphCommon = Object.keys(lock).filter((key) => key.endsWith("node_modules/@ts-morph/common"));
const minimatchMajors = tsMorphCommon.map((key) => {
  const resolved = resolveInLock(key, "minimatch");
  assert.ok(resolved, `lockfile resolves minimatch for ${key}`);
  return Number.parseInt(resolved.version, 10);
});
// minimatch dropped its default export in v9: from there on, ts-morph's glob calls throw.
const hazardLive = minimatchMajors.some((major) => major >= 9);

const installed = join(cli, "node_modules");
const skipWithoutInstall = {
  skip: !existsSync(join(installed, "vercel", "package.json")) && "tools/vercel-cli/node_modules is not installed",
};

const scriptFiles = function* (dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* scriptFiles(path);
    else if (/\.(?:[cm]?js|[cm]?ts)$/.test(entry.name) && !entry.name.endsWith(".d.ts")) yield path;
  }
};

test("the glob-call detector matches the ts-morph calls that throw on minimatch 11", () => {
  for (const call of [
    'project.getSourceFiles("**/*.ts")',
    "dir.getSourceFiles(globs)",
    'project.addSourceFilesAtPaths(["src/**/*.ts"])',
    "common.matchGlobs(paths, patterns, cwd)",
  ]) {
    assert.match(call, GLOB_CALL, call);
  }
  for (const call of ["project.getSourceFiles()", 'project.addSourceFileAtPath("a.ts")', "dir.getDescendantSourceFiles()"]) {
    assert.doesNotMatch(call, GLOB_CALL, call);
  }
});

test("with minimatch >= 9 under @ts-morph/common, the lockfile's ts-morph consumers are the audited ones", (t) => {
  assert.ok(tsMorphCommon.length > 0 || !lock["node_modules/ts-morph"], "ts-morph without @ts-morph/common");
  if (!hazardLive) return t.skip(`@ts-morph/common resolves minimatch ${minimatchMajors.join(", ") || "-"}`);
  const consumers = {};
  for (const [key, entry] of Object.entries(lock)) {
    const deps = { ...entry.dependencies, ...entry.optionalDependencies, ...entry.peerDependencies };
    if (key && (deps["ts-morph"] || deps["@ts-morph/common"])) {
      consumers[key.replace(/^.*node_modules\//, "")] = entry.version;
    }
  }
  assert.deepEqual(
    consumers,
    AUDITED_TS_MORPH_CONSUMERS,
    "tools/vercel-cli changed a ts-morph consumer while minimatch 11 is pinned: re-audit it for " +
      "getSourceFiles(glob)/addSourceFilesAtPaths calls (they throw \"minimatch__default.default is " +
      "not a function\") and update AUDITED_TS_MORPH_CONSUMERS in this test",
  );
});

test("no file under tools/vercel-cli (our own) calls a glob-matching ts-morph method", () => {
  const offenders = [];
  for (const file of scriptFiles(cli)) {
    if (relative(cli, file).split(/[\\/]/)[0] === "node_modules") continue;
    if (GLOB_CALL.test(readFileSync(file, "utf8"))) offenders.push(relative(root, file));
  }
  assert.deepEqual(offenders, [], "these call ts-morph glob methods, which throw on minimatch 11");
});

test("installed Vercel packages call no glob-matching ts-morph method", skipWithoutInstall, (t) => {
  if (!hazardLive) return t.skip("minimatch < 9 under @ts-morph/common");
  const offenders = [];
  for (const dir of ["vercel", "@vercel"].map((name) => join(installed, name)).filter(existsSync)) {
    for (const file of scriptFiles(dir)) {
      if (GLOB_CALL.test(readFileSync(file, "utf8"))) offenders.push(relative(installed, file));
    }
  }
  assert.deepEqual(offenders, [], "these call ts-morph glob methods, which throw on minimatch 11");
});

test("the installed ts-morph throws on a glob call exactly when the lockfile says it should", skipWithoutInstall, () => {
  const cliRequire = createRequire(join(cli, "package.json"));
  const { Project } = cliRequire("ts-morph");
  const project = new Project({ useInMemoryFileSystem: true });
  project.createSourceFile("/probe.ts", "export const probe = 1;");
  let error;
  try {
    project.getSourceFiles("/*.ts");
  } catch (caught) {
    error = caught;
  }
  if (hazardLive) {
    assert.match(String(error?.message), /minimatch.*is not a function/, "minimatch >= 9 breaks ts-morph globs");
  } else {
    assert.equal(error, undefined, "minimatch < 9 keeps ts-morph globs working");
  }
});
