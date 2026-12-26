// The build must not download fonts: docs/features/self-hosted-fonts.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(import.meta.url), "..", "..");
const read = (file) => readFileSync(resolve(root, file), "utf8");

test("no source file loads fonts from Google during the build", () => {
  for (const dir of ["app", "components", "hooks", "lib"]) {
    if (!existsSync(resolve(root, dir))) continue;
    for (const file of readdirSync(resolve(root, dir), { recursive: true })) {
      if (!/\.(tsx?|jsx?|css)$/.test(file)) continue;
      const path = join(dir, file);
      assert.doesNotMatch(read(path), /["']next\/font\/google["']|fonts\.(googleapis|gstatic)\.com/, path);
    }
  }
});

test("each font file is a woff2 with its licence beside it", () => {
  const layout = read("app/layout.tsx");
  for (const name of ["inter", "fraunces"]) {
    const file = `fonts/${name}-latin.woff2`;
    assert.ok(layout.includes(`"./${file}"`), `layout loads ${file}`);
    const bytes = readFileSync(resolve(root, "app", file));
    assert.equal(bytes.subarray(0, 4).toString("latin1"), "wOF2", file);
    assert.match(read(`app/fonts/OFL-${name}.txt`), /SIL Open Font License, Version 1\.1/i);
  }
});

test("the fallback faces the layout names are defined in globals.css", () => {
  const layout = read("app/layout.tsx");
  const css = read("app/globals.css");
  for (const name of ["Inter Fallback", "Fraunces Fallback"]) {
    assert.ok(layout.includes(`fallback: ["${name}"]`), `layout uses ${name}`);
    assert.ok(css.includes(`font-family: "${name}"`), `globals.css defines ${name}`);
  }
});
