// The phone menu locks page scrolling while it is open, so every link in the
// header, the logo included, must close it. Runs the real Header with stubbed
// hooks and reads the elements it returns.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = resolve(fileURLToPath(import.meta.url), "..", "..");
const require = createRequire(import.meta.url);
const { outputText } = ts.transpileModule(
  readFileSync(resolve(root, "components/home/header.tsx"), "utf8"),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }
);

const navLinks = [
  { label: "Products", href: "#products" },
  { label: "AI", href: "/ai" },
  { label: "Blog", href: "https://example.com", external: true },
];

// The header as rendered with the phone menu open, and what its links set.
function renderOpenMenu() {
  const menuSetTo = [];
  let stateIndex = 0;
  const stubs = {
    react: {
      // Header's second useState is mobileMenuOpen.
      useState: (initial) =>
        stateIndex++ === 1 ? [true, (v) => menuSetTo.push(v)] : [initial, () => {}],
      useEffect: () => {},
    },
    "react/jsx-runtime": require("react/jsx-runtime"),
    "next/link": { default: "a" },
    "next-themes": { useTheme: () => ({ theme: "dark", setTheme: () => {} }) },
    "lucide-react": { Menu: "svg", X: "svg" },
    "@/components/lamp-toggle": { LampToggle: "lamp-toggle" },
    "@/components/logo": { Logo: "logo" },
    "@/components/skip-link": { SkipLink: "skip-link" },
    "@/lib/current-section": { currentSection: () => "" },
    "@/lib/site-data": { navLinks },
  };
  const module = { exports: {} };
  new Function("require", "module", "exports", outputText)(
    (id) => {
      assert.ok(id in stubs, `header.tsx imports ${id}: add a stub for it`);
      return stubs[id];
    },
    module,
    module.exports
  );
  return { tree: module.exports.Header(), menuSetTo };
}

function find(node, match, found = []) {
  if (Array.isArray(node)) node.forEach((child) => find(child, match, found));
  else if (node?.props) {
    if (match(node)) found.push(node);
    find(node.props.children, match, found);
  }
  return found;
}

test("every link in the open phone menu, and the logo above it, closes the menu", () => {
  const { tree, menuSetTo } = renderOpenMenu();
  const [menu] = find(tree, (n) => n.props.className?.includes("mobile-menu-enter"));
  const menuLinks = find(menu, (n) => n.type === "a");
  assert.equal(menuLinks.length, navLinks.length);
  const [logo] = find(tree, (n) => n.props.href === "/");
  assert.ok(logo, "the header has a home link");
  for (const link of [logo, ...menuLinks]) {
    menuSetTo.length = 0;
    link.props.onClick?.();
    assert.deepEqual(menuSetTo, [false], `${link.props.href} leaves the menu open`);
  }
});
