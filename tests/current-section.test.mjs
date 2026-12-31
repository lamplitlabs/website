// Unit test for lib/current-section.ts: the homepage header stops marking a
// section once the visitor scrolls away from it (back up to the hero).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = resolve(fileURLToPath(import.meta.url), "..", "..");
const source = readFileSync(resolve(root, "lib/current-section.ts"), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { currentSection } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);
const ids = ["products", "engineering", "about", "contact"];

test("no section is current when the band holds none", () => {
  assert.equal(currentSection(ids, new Set()), "");
});

test("the lowest section in the band wins, whatever order it entered in", () => {
  assert.equal(currentSection(ids, new Set(["about", "engineering"])), "about");
  assert.equal(currentSection(ids, new Set(["engineering", "about"])), "about");
});

test("the header marks the section currentSection reports", () => {
  const header = readFileSync(resolve(root, "components/home/header.tsx"), "utf8");
  assert.match(header, /inBand\.delete\(id\)/);
  assert.match(header, /setActiveSection\(currentSection\(sectionIds, inBand\)\)/);
});
