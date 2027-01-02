// The product grid's free-text search (lib/product-search.ts) must filter the
// real catalog by case-insensitive, word-by-word (AND) substring match, and the grid
// must actually wire it into `filteredProducts`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = resolve(fileURLToPath(import.meta.url), "..", "..");
async function load(rel) {
  const source = readFileSync(resolve(root, rel), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
}
const { products, productCategories } = await load("lib/site-data.ts");
const search = await load("lib/product-search.ts");
const { audiences, withAudienceNames } = await load("lib/audiences.ts");
const { filterProductsByQuery, matchesProductQuery } = search;

test("blank or whitespace query keeps every product", () => {
  assert.equal(filterProductsByQuery(products, "").length, products.length);
  assert.equal(filterProductsByQuery(products, "   ").length, products.length);
});

test("query matches a product by the start of a name word, case-insensitively", () => {
  const target = products[0];
  const fragment = target.name.slice(0, Math.min(target.name.length, 4)).toUpperCase();
  const result = filterProductsByQuery(products, fragment);
  assert.ok(result.includes(target), `expected ${target.name} to match "${fragment}"`);
  for (const p of result) assert.ok(matchesProductQuery(p, fragment));
});

test("query matches by description substring when the name does not match", () => {
  const target = products.find((p) => p.description.split(/\s+/).some((w) => w.length > 5 && !p.name.toLowerCase().includes(w.toLowerCase())));
  assert.ok(target, "catalog has a product with a distinctive description word");
  const word = target.description.split(/\s+/).find((w) => w.length > 5 && !target.name.toLowerCase().includes(w.toLowerCase()));
  assert.ok(filterProductsByQuery(products, word).includes(target));
});

test("nonsense query matches nothing", () => {
  assert.deepEqual(filterProductsByQuery(products, "zzqxv-no-such-product"), []);
});

test("product grid wires the search input into filteredProducts", () => {
  const grid = readFileSync(resolve(root, "components/product-grid.tsx"), "utf8");
  assert.match(grid, /data-testid="product-search"/);
  assert.match(grid, /const filteredProducts = filterProductsByQuery\(/);
});

test("search query is mirrored into the ?q= URL param so a searched view can be shared/reloaded", () => {
  const { withSearchQueryParam, SEARCH_QUERY_PARAM } = search;
  assert.equal(SEARCH_QUERY_PARAM, "q");
  const base = new URL("https://lamplitlabs.com/?category=AI");
  const withQ = withSearchQueryParam(base, " ai ");
  assert.equal(withQ.searchParams.get("q"), "ai");
  assert.equal(withQ.searchParams.get("category"), "AI", "category param is preserved");
  assert.equal(withSearchQueryParam(withQ, "").searchParams.has("q"), false, "blank query removes ?q=");

  const grid = readFileSync(resolve(root, "components/product-grid.tsx"), "utf8");
  assert.match(grid, /window\.history\.replaceState\([\s\S]*?withSearchQueryParam\(new URL\(window\.location\.href\), next\)/, "grid writes ?q= via replaceState on search input");
  assert.match(grid, /\.get\(\s*SEARCH_QUERY_PARAM\s*\)/, "grid restores ?q= on mount");
  assert.match(grid, /if \(category \|\| initialQuery\?\.trim\(\)\) \{/, "a shared ?q= link scrolls to the results, unless the URL has its own #anchor");
});

test("a ?category= link opens its category in any letter case, and an unknown value is ignored", () => {
  const { categoryFromParam } = search;
  for (const category of productCategories) {
    for (const typed of [category, category.toLowerCase(), category.toUpperCase()]) {
      assert.equal(categoryFromParam(typed, productCategories), category, `?category=${typed}`);
    }
  }
  for (const unknown of [null, "", "nope", "a", "all"]) {
    assert.equal(categoryFromParam(unknown, productCategories), null, `?category=${unknown}`);
  }
});

test("query matches a product by tag substring (case-insensitive) when name/description do not", () => {
  const target = products.find((p) => p.tags?.some((t) => {
    const needle = t.slice(0, Math.min(t.length, 6)).toLowerCase();
    return needle.length >= 3 && !p.name.toLowerCase().includes(needle) && !p.description.toLowerCase().includes(needle);
  }));
  assert.ok(target, "catalog has a product whose tag is not in its name/description");
  const tag = target.tags.find((t) => {
    const needle = t.slice(0, Math.min(t.length, 6)).toLowerCase();
    return needle.length >= 3 && !target.name.toLowerCase().includes(needle) && !target.description.toLowerCase().includes(needle);
  });
  const fragment = tag.slice(0, Math.min(tag.length, 6)).toUpperCase();
  const result = filterProductsByQuery(products, fragment);
  assert.ok(result.includes(target), `expected ${target.name} to match tag fragment "${fragment}"`);
  for (const p of result) assert.ok(matchesProductQuery(p, fragment));
  assert.ok(matchesProductQuery(target, tag.toLowerCase()), "full tag matches lower-cased");
  assert.deepEqual(filterProductsByQuery(products, "zzqxv-no-such-tag-or-name"), []);
});

test("tags remain searchable without chips on the product cards", () => {
  const grid = readFileSync(resolve(root, "components/product-grid.tsx"), "utf8");
  assert.doesNotMatch(grid, /data-testid="product-tag"/);
  // Every product's tags narrow the catalog to products sharing the tag (and never to zero).
  for (const p of products) {
    for (const tag of p.tags ?? []) {
      const result = filterProductsByQuery(products, tag);
      assert.ok(result.includes(p), `${p.name} matches its own tag "${tag}"`);
      for (const r of result) assert.ok(matchesProductQuery(r, tag));
    }
  }
});

test("query matches a product by title (tagline) word when name/description/tags do not", () => {
  const notElsewhere = (p, w) => {
    const needle = w.toLowerCase();
    return needle.length >= 4 && !p.name.toLowerCase().includes(needle) && !p.description.toLowerCase().includes(needle) && !(p.tags ?? []).some((t) => t.toLowerCase().includes(needle));
  };
  const pick = (p) => (p.title ?? "").split(/\s+/).map((w) => w.replace(/[^a-z0-9]/gi, "")).find((w) => notElsewhere(p, w));
  const target = products.find((p) => pick(p));
  assert.ok(target, "catalog has a product with a title word absent from its name/description/tags");
  const word = pick(target);
  const result = filterProductsByQuery(products, word.toUpperCase());
  assert.ok(result.includes(target), `expected ${target.name} to match title word "${word}"`);
  for (const p of result) assert.ok(matchesProductQuery(p, word));
  assert.ok(matchesProductQuery({ name: "x", description: "y", title: "Stay in control" }, "CONTROL"));
  assert.equal(matchesProductQuery({ name: "x", description: "y" }, "control"), false, "missing title does not throw or match");
});

test("query matches a product by longDescription (PDP body) word when name/title/description/tags do not", () => {
  const notElsewhere = (p, needle) =>
    needle.length >= 4 &&
    !p.name.toLowerCase().includes(needle) &&
    !(p.title ?? "").toLowerCase().includes(needle) &&
    !p.description.toLowerCase().includes(needle) &&
    !(p.tags ?? []).some((t) => t.toLowerCase().includes(needle));
  // Concrete case from the task: Fachsprachprüfung's detail copy mentions doctors.
  const fsp = products.find((p) => p.slug === "fachsprachprufung");
  assert.ok(fsp, "catalog has fachsprachprufung");
  assert.ok(fsp.longDescription.toLowerCase().includes("doctors"), "longDescription mentions doctors");
  assert.ok(notElsewhere(fsp, "doctors"), "'doctors' appears only in longDescription");
  const result = filterProductsByQuery(products, "DOCTORS");
  assert.ok(result.includes(fsp), "expected Fachsprachprüfung to match a longDescription-only word");
  for (const p of result) assert.ok(matchesProductQuery(p, "doctors"));
  assert.ok(matchesProductQuery({ name: "x", description: "y", longDescription: "Built for doctors in Germany" }, "germany"));
  assert.equal(matchesProductQuery({ name: "x", description: "y" }, "germany"), false, "missing longDescription does not throw or match");
  // The grid must actually hand longDescription to the matcher.
  const grid = readFileSync(resolve(root, "components/product-grid.tsx"), "utf8");
  assert.match(grid, /const filteredProducts = filterProductsByQuery\(categoryProducts, query\)/);
  const siteData = readFileSync(resolve(root, "lib/site-data.ts"), "utf8");
  assert.match(siteData, /longDescription: string;/, "Product type carries longDescription so categoryProducts items expose it to the matcher");
  const searchSrc = readFileSync(resolve(root, "lib/product-search.ts"), "utf8");
  assert.match(searchSrc, /longDescription\?: string;/);
  assert.match(searchSrc, /^\s*\*.*longDescription/m, "doc comment mentions longDescription");
});

test("query folds diacritics so plain-ASCII typing matches accented catalog copy (Fachsprachprüfung)", () => {
  const fsp = products.find((p) => p.slug === "fachsprachprufung");
  assert.ok(fsp, "catalog has fachsprachprufung");
  const hasAccent = fsp.title.includes("ü") || fsp.longDescription.includes("ü");
  assert.ok(hasAccent, "fachsprachprufung copy uses an accented character the ASCII query must still match");
  const result = filterProductsByQuery(products, "prufung");
  assert.ok(result.includes(fsp), "expected ASCII 'prufung' to match accented 'Fachsprachprüfung' copy");
  assert.ok(matchesProductQuery({ name: "x", description: "y", title: "Fachsprachprüfung simulation" }, "prufung"));
  // Accented queries must still match accented copy (no regression from folding).
  assert.ok(matchesProductQuery({ name: "x", description: "y", title: "Fachsprachprüfung simulation" }, "prüfung"));
});

test("umlauts spelled out (ue/ae/oe) find German copy: 'fachsprachpruefung', 'einbuergerungstest', 'buergeramt'", () => {
  const names = (q) => filterProductsByQuery(products, q).map((p) => p.slug);
  assert.ok(names("fachsprachpruefung").includes("fachsprachprufung"));
  assert.ok(names("einbuergerungstest").includes("leben-in-deutschland"));
  assert.ok(names("buergeramt").includes("eszett"));
  assert.ok(names("Fachsprachprüfung").includes("fachsprachprufung"), "umlaut spelling still matches");
  assert.ok(names("fachsprachprufung").includes("fachsprachprufung"), "plain fold still matches");
  // ä and ö, upper case too, on a made-up catalogue.
  const catalogue = [
    { name: "Plain", description: "Nothing special" },
    { name: "Amt", description: "Für Ärzte und Schöffen" },
  ];
  for (const q of ["fuer", "aerzte", "AERZTE", "schoeffen", "arzte", "schöffen"]) {
    assert.deepEqual(filterProductsByQuery(catalogue, q).map((p) => p.name), ["Amt"], `"${q}" finds Amt`);
  }
  // The query is not folded: words that already hold "ue"/"oe" keep their meaning.
  for (const q of ["true", "queue", "zzqxnosuch"]) assert.deepEqual(names(q), [], `"${q}" finds nothing`);
  for (const q of ["question", "goethe", "dialogues"]) assert.ok(names(q).length > 0, `"${q}" still finds a product`);
});

test("query folds letters NFD keeps whole: 'strasse' finds 'Straße' (and æ, ø, đ, ł)", () => {
  const catalogue = [
    { name: "Plain", description: "Nothing special" },
    { name: "Kiez", description: "Finds every Straße in Berlin" },
    { name: "Nord", description: "Træning for Øresund", tags: ["Đà Nẵng", "Łódź"] },
  ];
  assert.deepEqual(filterProductsByQuery(catalogue, "strasse").map((p) => p.name), ["Kiez"]);
  assert.deepEqual(filterProductsByQuery(catalogue, "STRASSE berlin").map((p) => p.name), ["Kiez"]);
  // The native spelling still matches, in either case.
  assert.deepEqual(filterProductsByQuery(catalogue, "straße").map((p) => p.name), ["Kiez"]);
  assert.deepEqual(filterProductsByQuery(catalogue, "STRAẞE").map((p) => p.name), ["Kiez"]);
  for (const q of ["traening", "oresund", "da nang", "lodz", "Øresund", "łódź"]) {
    assert.deepEqual(filterProductsByQuery(catalogue, q).map((p) => p.name), ["Nord"], `"${q}" finds Nord`);
  }
  // œ→oe, ð→d, þ→th, upper and lower case, native spelling still matching.
  const more = [
    { name: "Plain", description: "Nothing special" },
    { name: "Atelier", description: "Œuvre complète", tags: ["Þingvellir", "Guðrún"] },
  ];
  for (const q of ["oeuvre", "thingvellir", "gudrun", "Œuvre", "þingvellir", "guðrún"]) {
    assert.deepEqual(filterProductsByQuery(more, q).map((p) => p.name), ["Atelier"], `"${q}" finds Atelier`);
  }
});

test("search finds a product by its Key Features highlight titles", () => {
  const withHighlights = products.filter((p) => p.highlights?.length);
  assert.ok(withHighlights.length > 0);
  for (const p of withHighlights) {
    for (const h of p.highlights) {
      const hits = search.filterProductsByQuery(products, h.title);
      assert.ok(hits.includes(p), `"${h.title}" should find ${p.name}`);
    }
  }
});

test("multi-word query matches word by word: 'Security Azure' finds Azure Compliance Matrix", () => {
  const target = products.find((p) => p.name === "Azure Compliance Matrix");
  assert.ok(target, "catalog has Azure Compliance Matrix");
  const result = filterProductsByQuery(products, "Security Azure");
  assert.ok(result.includes(target), "words in a different order from different chips still match");
  assert.ok(result.length < products.length, "a two-word query narrows the catalog");
  for (const p of result) {
    assert.ok(matchesProductQuery(p, "security") && matchesProductQuery(p, "azure"), `${p.name} matches every word`);
  }
  assert.ok(filterProductsByQuery(products, "  azure\tSECURITY  ").includes(target), "extra whitespace and case are ignored");
});

test("multi-word query is AND, not OR: one unknown word matches nothing", () => {
  assert.ok(filterProductsByQuery(products, "Azure").length > 0);
  assert.deepEqual(filterProductsByQuery(products, "Azure zzqxnosuch"), []);
});

test("an adjacent phrase that matched before still matches", () => {
  const target = products.find((p) => p.name === "Azure Compliance Matrix");
  assert.ok(filterProductsByQuery(products, "Compliance Matrix").includes(target));
});

test("results rank name matches first: 'azure' lists Azure products before products that only mention Azure elsewhere", () => {
  // Synthetic catalogue: the Azure-named product sits last, the others only mention Azure in body copy.
  const catalogue = [
    { name: "Helper", description: "Works with Azure subscriptions" },
    { name: "Notes", description: "Plain notes", highlights: [{ title: "Azure export", description: "x" }] },
    { name: "Azure Widget", description: "A widget" },
  ];
  assert.deepEqual(
    filterProductsByQuery(catalogue, "azure").map((p) => p.name),
    ["Azure Widget", "Helper", "Notes"],
    "name match first, ties keep catalogue order"
  );
  assert.deepEqual(filterProductsByQuery(catalogue, "").map((p) => p.name), ["Helper", "Notes", "Azure Widget"], "blank query keeps catalogue order");

  // Real catalogue: every query that hits a product name lists the name matches before the rest.
  for (const q of ["azure", "developer", "tools", "forge"]) {
    const result = filterProductsByQuery(products, q);
    const hits = result.map((p) => p.name.toLowerCase().includes(q));
    assert.ok(hits.includes(true), `"${q}" matches at least one product name`);
    assert.deepEqual(hits, [...hits].sort((a, b) => Number(b) - Number(a)), `"${q}" lists name matches first: ${result.map((p) => p.name).join(", ")}`);
  }
  const azure = filterProductsByQuery(products, "azure");
  assert.ok(azure.length > 0 && azure[0].name.toLowerCase().includes("azure"), "first 'azure' result is an Azure product");
});

test("within equal name rank, tag matches come before description-only matches: 'security' lists Security-tagged products first", () => {
  // Synthetic catalogue: neither name contains the word; the tagged product sits last.
  const catalogue = [
    { name: "Helper", description: "Hardens your security posture", tags: ["Utilities"] },
    { name: "Notes", description: "Plain notes", tags: ["Productivity"], highlights: [{ title: "Security export", description: "x" }] },
    { name: "Vault", description: "Stores secrets", tags: ["Azure", "Security"] },
    { name: "Security Center", description: "A dashboard", tags: ["Web"] },
  ];
  assert.deepEqual(
    filterProductsByQuery(catalogue, "security").map((p) => p.name),
    ["Security Center", "Vault", "Helper", "Notes"],
    "name match first, then tag match, then catalogue order"
  );
  // A tag matches only as a whole tag or a whole word of it: "ai" ranks "Sovereign AI", not "Training".
  const chips = [
    { name: "One", description: "ai mention", tags: ["Training"] },
    { name: "Two", description: "plain", tags: ["Sovereign AI"] },
  ];
  assert.deepEqual(filterProductsByQuery(chips, "ai").map((p) => p.name), ["Two", "One"]);

  // Real catalogue: every non-name match labelled with the query word (a tag, the category tab or the
  // status badge) precedes the unlabelled ones.
  for (const q of ["security", "german", "germany", "language", "medical", "education"]) {
    const result = filterProductsByQuery(products, q);
    const rest = result.filter((p) => !p.name.toLowerCase().includes(q));
    const labels = (p) => [...p.tags, p.category, p.status];
    const tagged = rest.map((p) => labels(p).some((t) => t.toLowerCase().split(/\s+/).includes(q) || t.toLowerCase() === q));
    assert.deepEqual(tagged, [...tagged].sort((a, b) => Number(b) - Number(a)), `"${q}" lists tagged products first: ${result.map((p) => p.name).join(", ")}`);
  }
  assert.equal(filterProductsByQuery(products, "germany")[0].name, "Leben in Deutschland", "'germany' starts with the Germany-tagged product");
});

test("the status badge and category tab rank like tags: 'live' lists every Live product before Eszett", () => {
  // Eszett is "In development" but its copy says it "lives on your phone"; the badge outranks the copy.
  const eszett = products.find((p) => p.name === "Eszett");
  assert.equal(eszett?.status, "In development", "Eszett is the In development product whose copy mentions 'lives'");
  const live = filterProductsByQuery(products, "live");
  const names = live.map((p) => p.name);
  assert.ok(names.includes("Eszett"), "'live' still finds Eszett through its copy");
  const liveBadged = live.filter((p) => p.status === "Live");
  assert.ok(liveBadged.length > 0, "'live' finds Live products");
  for (const p of liveBadged) {
    assert.ok(names.indexOf(p.name) < names.indexOf("Eszett"), `Live ${p.name} is listed before Eszett: ${names.join(", ")}`);
  }

  // Two labels typed: the two Live Education products come before Eszett (Education, In development).
  const liveEducation = filterProductsByQuery(products, "live education").map((p) => p.name);
  const liveEducationProducts = products.filter((p) => p.status === "Live" && p.category === "Education").map((p) => p.name);
  assert.equal(liveEducationProducts.length, 2, "the catalogue has two Live Education products");
  assert.deepEqual(
    new Set(liveEducation.slice(0, 2)),
    new Set(liveEducationProducts),
    `'live education' lists the Live Education products first: ${liveEducation.join(", ")}`
  );
  assert.equal(liveEducation.at(-1), "Eszett", "Eszett comes after them");

  // Synthetic catalogue: category and status count as whole labels or whole words, like tags.
  const catalogue = [
    { name: "Copy", description: "It lives on your phone and teaches education basics", tags: ["Phone"], category: "Tools", status: "In development" },
    { name: "Badge", description: "A live product", tags: ["Web"], category: "Tools", status: "Live" },
    { name: "Tab", description: "Education app", tags: ["Web"], category: "Education", status: "In development" },
  ];
  assert.deepEqual(filterProductsByQuery(catalogue, "live").map((p) => p.name), ["Badge", "Copy"]);
  assert.deepEqual(filterProductsByQuery(catalogue, "education").map((p) => p.name), ["Tab", "Copy"]);
  // A badge word must be whole: "dev" is no label hit for "In development", so catalogue order stays.
  const dev = [
    { name: "Mentions", description: "dev notes", tags: ["Web"], status: "Live" },
    { name: "Building", description: "A dashboard for dev teams", tags: ["Web"], status: "In development" },
  ];
  assert.deepEqual(filterProductsByQuery(dev, "dev").map((p) => p.name), ["Mentions", "Building"]);
});

test("punctuation in the copy is optional: 'drawio', 'ondevice', 'selfhosted' find their products", () => {
  const names = (q) => filterProductsByQuery(products, q).map((p) => p.name);
  for (const [q, name] of [
    ["drawio", "Azure Draw.io Assets"],
    ["Draw.io", "Azure Draw.io Assets"],
    ["ondevice", "Eszett"],
    ["on-device", "Eszett"],
    ["selfhosted", "Forge"],
    ["self-hosted", "Forge"],
    ["a1c2", "Eszett"],
  ]) {
    const result = names(q);
    assert.ok(result.includes(name), `"${q}" finds ${name}: got ${result.join(", ")}`);
    assert.ok(result.length < products.length, `"${q}" does not return the whole catalogue`);
  }
  // Synthetic: slash- and dot-joined words match without their punctuation, AND still applies.
  const catalogue = [
    { name: "Codec", description: "An Encoder/Decoder for OData v4.01" },
    { name: "Other", description: "Plain copy" },
  ];
  assert.deepEqual(filterProductsByQuery(catalogue, "encoderdecoder v401").map((p) => p.name), ["Codec"]);
  assert.deepEqual(filterProductsByQuery(catalogue, "drawiozzqx"), []);
  assert.deepEqual(filterProductsByQuery(products, "drawiozzqx"), []);
  assert.deepEqual(filterProductsByQuery(products, "Azure zzqxnosuch"), []);
});

test("quotes, brackets and end punctuation around a word are ignored: '\"Eszett\"', '(AI)', 'azure?', 'edmx tools.'", () => {
  const names = (q) => filterProductsByQuery(products, q).map((p) => p.name);
  for (const [wrapped, bare] of [
    ['"Eszett"', "Eszett"],
    ["\u201cAzure\u201d", "Azure"],
    ["'OData'", "OData"],
    ["(AI)", "AI"],
    ["azure?", "azure"],
    ["edmx tools.", "edmx tools"],
    ["fachsprachtrainer,", "fachsprachtrainer"],
    ["security!", "security"],
  ]) {
    const expected = names(bare);
    assert.ok(expected.length > 0, `"${bare}" finds something`);
    assert.deepEqual(names(wrapped), expected, `"${wrapped}" lists what "${bare}" lists`);
  }
  // Inner marks stay: "draw.io" and ".net" still find their products.
  assert.ok(names("draw.io").includes("Azure Draw.io Assets"));
  assert.ok(names(".net").includes("EDMX Tools"));
  // Nonsense stays nonsense however it is wrapped.
  for (const q of ["(zzqxnosuch)", "zzqxnosuch?", '"azure zzqxnosuch"']) {
    assert.deepEqual(filterProductsByQuery(products, q), [], `"${q}" finds nothing`);
  }
  // A query that is only punctuation behaves like an empty box.
  assert.equal(filterProductsByQuery(products, "?").length, products.length);
  assert.equal(filterProductsByQuery(products, '""').length, products.length);
});

test("possessive query words find what the plain word finds: hive's, valentine\u2019s day, languages\u2019", () => {
  const names = (q) => filterProductsByQuery(products, q).map((p) => p.name);
  for (const [possessive, plain] of [
    ["hive's", "hive"],
    ["hive\u2019s", "hive"],
    ["hive\u02bcs", "hive"],
    ["hive`s", "hive"],
    ["languages\u2019", "languages"],
    ["languages'", "languages"],
    ["valentine\u2019s day", "valentine's day"],
  ]) {
    const expected = names(plain);
    assert.ok(expected.length > 0 && expected.length < products.length, `"${plain}" finds some products`);
    assert.deepEqual(names(possessive), expected, `"${possessive}" lists what "${plain}" lists`);
  }
  assert.ok(names("valentine's day").includes("Amistio"), `"valentine's day" finds Amistio`);
  // Dropping the possessive never makes an unknown word match.
  for (const q of ["zzqxnosuch's", "zzqxnosuch\u2019s", "azure zzqxnosuch's"]) {
    assert.deepEqual(filterProductsByQuery(products, q), [], `"${q}" finds nothing`);
  }
});

test("two labels joined by / , + & ; | or _ list what they list with a space: 'azure/security', 'compliance,azure'", () => {
  const slugs = (q) => filterProductsByQuery(products, q).map((p) => p.slug);
  for (const [joined, spaced] of [
    ["azure/security", "azure security"],
    ["compliance,azure", "compliance azure"],
    ["compliance, azure", "compliance azure"],
    ["edmx+odata", "edmx odata"],
    ["greeting cards&invitations", "greeting cards invitations"],
    ["azure;security", "azure security"],
    ["azure|security", "azure security"],
    ["azure_compliance", "azure compliance"],
    ["azure / security", "azure security"],
  ]) {
    const expected = slugs(spaced);
    assert.ok(expected.length > 0, `"${spaced}" finds something`);
    assert.ok(expected.length < products.length, `"${spaced}" narrows the catalogue`);
    assert.deepEqual(slugs(joined), expected, `"${joined}" lists what "${spaced}" lists`);
  }
  assert.ok(slugs("azure/security").includes("azure-compliance-matrix"));
  // Joined words stay AND: one unknown word still finds nothing.
  for (const q of ["azure/zzqxnosuch", "zzqx,azure", "azure+zzqxnosuch"]) {
    assert.deepEqual(filterProductsByQuery(products, q), [], `"${q}" finds nothing`);
  }
  // Dots do not split: "draw.io", ".net" and web addresses work as before.
  assert.equal(slugs("draw.io")[0], "azure-drawio-assets", `"draw.io" lists Azure Draw.io Assets first`);
  assert.equal(slugs(".net")[0], "edmx-tools", `".net" lists EDMX Tools first`);
  assert.deepEqual(slugs("amistio.com"), ["amistio"], `"amistio.com" lists Amistio alone`);
});

test("two products or tabs joined by or / vs / versus list both: 'hive or amistio', 'education or azure'", () => {
  const slugs = (q) => filterProductsByQuery(products, q).map((p) => p.slug);
  assert.deepEqual(slugs("hive or amistio"), ["hive", "amistio"]);
  assert.deepEqual(slugs("Amistio OR Hive"), ["amistio", "hive"], "first side first");
  for (const c of [" or ", " vs ", " versus ", " vs. "]) {
    for (const [a, b] of [["hive", "eszett"], ["education", "azure"], ["ai", "education"]]) {
      const expected = [...new Set([...slugs(a), ...slugs(b)])];
      assert.ok(slugs(a).length > 0 && slugs(b).length > 0, `"${a}" and "${b}" each find something`);
      assert.deepEqual(slugs(a + c + b), expected, `"${a}${c}${b}" lists both sides`);
    }
  }
  // A side that finds nothing keeps the AND search, so the query finds nothing.
  for (const q of ["azure or zzqxnosuch", "zzqx or zzqy", "zzqxnosuch vs hive"]) {
    assert.deepEqual(filterProductsByQuery(products, q), [], `"${q}" finds nothing`);
  }
  // Without a connector the words stay AND.
  assert.deepEqual(slugs("azure security"), ["azure-compliance-matrix"]);
  assert.deepEqual(slugs("azure and security"), ["azure-compliance-matrix"]);
  // A connector with nothing on one side is not a split: no other product joins.
  assert.ok(!slugs("hive or").includes("amistio"));
  assert.ok(!slugs("or amistio").includes("hive"));
});

test("a product name typed joined or as its slug finds the product: 'edmxtools', 'azure-compliance-matrix'", () => {
  const names = (q) => filterProductsByQuery(products, q).map((p) => p.name);
  for (const [q, name] of [
    ["edmxtools", "EDMX Tools"],
    ["edmx-tools", "EDMX Tools"],
    ["forge", "Forge"],
    ["azurecompliancematrix", "Azure Compliance Matrix"],
    ["azure-compliance-matrix", "Azure Compliance Matrix"],
    ["leben-in-deutschland", "Leben in Deutschland"],
    ["azure-drawio-assets", "Azure Draw.io Assets"],
  ]) {
    const result = names(q);
    assert.ok(result.includes(name), `"${q}" finds ${name}: got ${result.join(", ")}`);
    assert.ok(result.length < products.length, `"${q}" does not return the whole catalogue`);
  }
  // Every word still has to match: junk joined on or hyphenated in finds nothing.
  for (const q of ["azurezzqxnosuch", "azure-zzqxnosuch", "zzqx-no-such", "qwerty-uiop"]) {
    assert.deepEqual(names(q), [], `"${q}" finds nothing`);
  }
  assert.ok(names("azure").length < products.length, `"azure" does not return the whole catalogue`);
});

test("a joined match across a word gap must start at a word: 'agets' suggests 'agents', not 'languAGE Tutor'", () => {
  const { suggestProductQuery } = search;
  // Synthetic: the typo only appears joined across a gap that starts mid-word.
  const catalogue = [
    { name: "Tutor", description: "Started with a German language tutor" },
    { name: "Harness", description: "Runs coding agents", tags: ["AI Agents"] },
  ];
  assert.deepEqual(filterProductsByQuery(catalogue, "agets"), []);
  assert.deepEqual(suggestProductQuery(catalogue, "agets")?.products.map((p) => p.name), ["Harness"]);
  // A join that starts at a word still matches, inside the copy as well as the name.
  assert.deepEqual(filterProductsByQuery(catalogue, "languagetutor").map((p) => p.name), ["Tutor"]);
  // Real catalogue: each typo gets the spelling suggestion for the product it means.
  for (const [q, word, name] of [
    ["agets", "agents", "Hive"],
    ["assts", "assets", "Azure Draw.io Assets"],
  ]) {
    assert.deepEqual(filterProductsByQuery(products, q), [], `"${q}" has no direct match`);
    const suggestion = suggestProductQuery(products, q);
    assert.equal(suggestion?.query, word, `"${q}" suggests "${word}"`);
    assert.ok(suggestion.products.some((p) => p.name === name), `"${q}" suggests ${name}`);
  }
});

test("a name typed joined ranks as a name match: 'edmxtools' lists EDMX Tools first", () => {
  // Synthetic: the mention comes first in catalogue order, the named product still leads.
  const catalogue = [
    { name: "Mention", description: "Pairs well with EDMX Tools and edmxtools exports" },
    { name: "EDMX Tools", description: "Inspect OData metadata" },
  ];
  assert.deepEqual(filterProductsByQuery(catalogue, "edmxtools").map((p) => p.name), ["EDMX Tools", "Mention"]);
  assert.deepEqual(filterProductsByQuery(catalogue, "EDMX Tools").map((p) => p.name), ["EDMX Tools", "Mention"]);
  // Real catalogue: each joined name puts its product at the top.
  for (const [q, name] of [
    ["edmxtools", "EDMX Tools"],
    ["forge", "Forge"],
    ["azurecompliancematrix", "Azure Compliance Matrix"],
    ["azuredrawioassets", "Azure Draw.io Assets"],
  ]) {
    assert.equal(filterProductsByQuery(products, q)[0]?.name, name, `"${q}" lists ${name} first`);
  }
});

test("did-you-mean: a query with one stray word suggests the query without it", () => {
  const { suggestProductQuery } = search;
  const drawio = products.find((p) => p.name === "Azure Draw.io Assets");
  assert.ok(drawio, "catalog has Azure Draw.io Assets");
  // The strict match stays AND: the stray word still empties filterProductsByQuery…
  assert.deepEqual(filterProductsByQuery(products, "drawio zzz"), []);
  // …and the suggestion drops it, so the grid can still list the product.
  const hint = suggestProductQuery(products, "drawio zzz");
  assert.ok(hint, "a two-word query with one stray word gets a suggestion");
  assert.equal(hint.query, "drawio");
  assert.equal(hint.dropped, "zzz");
  assert.ok(hint.products.includes(drawio));
  assert.deepEqual(hint.products, filterProductsByQuery(products, "drawio"));
  // The stray word can come first, and the kept words keep their spelling.
  const lead = suggestProductQuery(products, "zzqx Draw.io");
  assert.equal(lead?.query, "Draw.io");
  assert.ok(lead.products.includes(drawio));
  // Three words with one stray: the two good words still narrow (AND).
  const three = suggestProductQuery(products, "Security Azure zzqxnosuch");
  assert.equal(three?.query, "Security Azure");
  assert.deepEqual(three.products, filterProductsByQuery(products, "Security Azure"));
});

test("did-you-mean: no suggestion when the query matches, is one word, or no single drop helps", () => {
  const { suggestProductQuery } = search;
  assert.equal(suggestProductQuery(products, "Security Azure"), null, "a matching query needs no hint");
  assert.equal(suggestProductQuery(products, "drawiozzqx"), null, "a single word has nothing to drop");
  assert.equal(suggestProductQuery(products, "   "), null);
  assert.equal(suggestProductQuery(products, "zzqx no such product 7"), null, "nonsense still finds nothing");
  assert.equal(suggestProductQuery(products, "zzqx yyqx"), null);
  // The narrowest retry wins; on a tie the later word is dropped.
  const catalogue = [
    { name: "Alpha", description: "red green" },
    { name: "Beta", description: "red" },
    { name: "Gamma", description: "blue" },
  ];
  assert.equal(suggestProductQuery(catalogue, "red green blue")?.query, "red green");
  assert.equal(suggestProductQuery(catalogue, "green blue")?.query, "green");
});

test("did-you-mean: a typo inside a multi-word query is corrected, not dropped", () => {
  const { suggestProductQuery } = search;
  const compliance = products.find((p) => p.name === "Azure Compliance Matrix");
  assert.ok(compliance, "catalog has Azure Compliance Matrix");
  // The strict match stays AND, so the misspelled word still empties the grid…
  assert.deepEqual(filterProductsByQuery(products, "azure complianse"), []);
  // …and the hint corrects it instead of dropping it to the broader "azure".
  const hint = suggestProductQuery(products, "azure complianse");
  assert.equal(hint?.query, "azure compliance");
  assert.equal(hint.dropped, "complianse");
  assert.deepEqual(hint.products, [compliance]);
  assert.deepEqual(hint.products, filterProductsByQuery(products, "azure compliance"));
  // A swapped pair of letters in the first word, other words kept as typed.
  assert.equal(suggestProductQuery(products, "secruity Azure")?.query, "security Azure");
  // Two misspelled words are both corrected.
  const both = suggestProductQuery(products, "secruity complance");
  assert.equal(both?.query, "security compliance");
  assert.equal(both.dropped, "secruity complance");
  assert.deepEqual(both.products, [compliance]);
  // Junk that is no catalogue word one edit away still falls back to the drop.
  assert.equal(suggestProductQuery(products, "drawio zzz")?.query, "drawio");
  assert.equal(suggestProductQuery(products, "Security Azure zzqxnosuch")?.query, "Security Azure");
  assert.equal(suggestProductQuery(products, "zzqx yyqx"), null);
});

test("did-you-mean: a typo and a junk word together are corrected and dropped in one hint", () => {
  const { suggestProductQuery } = search;
  const compliance = products.find((p) => p.name === "Azure Compliance Matrix");
  assert.ok(compliance, "catalog has Azure Compliance Matrix");
  assert.deepEqual(filterProductsByQuery(products, "azure complianse zzqx"), []);
  const hint = suggestProductQuery(products, "azure complianse zzqx");
  assert.equal(hint?.query, "azure compliance");
  assert.equal(hint.dropped, "complianse zzqx");
  assert.deepEqual(hint.products, [compliance]);
  assert.deepEqual(hint.products, filterProductsByQuery(products, "azure compliance"));
  // The junk word can come first, and the corrected word is never the one dropped.
  assert.equal(suggestProductQuery(products, "zzqx azure complianse")?.query, "azure compliance");
  assert.equal(suggestProductQuery(products, "secruity complance zzqx")?.query, "security compliance");
  // Nonsense with no correctable word still finds nothing.
  assert.equal(suggestProductQuery(products, "zzqx no such product 7"), null);
});

test("did-you-mean: a typo in a plural or -ing word is corrected to that form", () => {
  const { suggestProductQuery } = search;
  // The copy may hold only "developer", "integration" or "device", so the hint
  // vocabulary also knows their plural and -ing forms.
  for (const [typo, fixed] of [
    ["develping", "developing"],
    ["leanring", "learning"],
    ["integrtions", "integrations"],
    ["certifiations", "certifications"],
    ["devces", "devices"],
    ["souces", "sources"],
  ]) {
    assert.deepEqual(filterProductsByQuery(products, typo), [], `"${typo}" alone finds nothing`);
    const hint = suggestProductQuery(products, typo);
    assert.equal(hint?.query, fixed, `"${typo}" suggests "${fixed}"`);
    assert.ok(hint.products.length > 0 && hint.products.length < products.length);
    assert.deepEqual(hint.products, filterProductsByQuery(products, fixed));
  }
  // An inflected ending on nonsense still gets no hint.
  assert.equal(suggestProductQuery(products, "zzqxings"), null);
});

test("did-you-mean: a typo of an inflected word the copy has only in another form is corrected", () => {
  const { suggestProductQuery } = search;
  // The copy has "documentation", "citizenship", "exported" and "explains",
  // never "documents", "citizens", "exporting" or "explaining"; those still
  // find products through the search's own plural and verb matching, so a
  // typo of them gets the hint too.
  for (const [typo, fixed] of [
    ["docuents", "documents"],
    ["docmuents", "documents"],
    ["documnting", "documenting"],
    ["citiens", "citizens"],
    ["expoting", "exporting"],
    ["explaning", "explaining"],
  ]) {
    assert.deepEqual(filterProductsByQuery(products, typo), [], `"${typo}" alone finds nothing`);
    const hint = suggestProductQuery(products, typo);
    assert.equal(hint?.query, fixed, `"${typo}" suggests "${fixed}"`);
    assert.ok(hint.products.length > 0 && hint.products.length < products.length);
    assert.deepEqual(hint.products, filterProductsByQuery(products, fixed));
  }
  assert.equal(suggestProductQuery(products, "zzqxations"), null);
});

test("did-you-mean: a 4-letter word with two neighbouring letters swapped is corrected", () => {
  const { suggestProductQuery } = search;
  for (const [typo, fixed, name] of [
    ["hvie", "hive", "Hive"],
    ["emdx", "edmx", "EDMX Tools"],
    ["darw", "draw", "Azure Draw.io Assets"],
  ]) {
    assert.deepEqual(filterProductsByQuery(products, typo), [], `"${typo}" alone finds nothing`);
    const hint = suggestProductQuery(products, typo);
    assert.equal(hint?.query, fixed, `"${typo}" suggests "${fixed}"`);
    assert.ok(hint.products.some((product) => product.name === name), `"${typo}" lists ${name}`);
    assert.deepEqual(hint.products, filterProductsByQuery(products, fixed));
  }
  // Only a swap: one changed or dropped letter in a word this short gets no hint.
  assert.equal(suggestProductQuery(products, "hime"), null);
  assert.equal(suggestProductQuery(products, "zzqx"), null);
});

test("did-you-mean: a typo of the base word behind an -er or -ment catalogue word is corrected", () => {
  const { suggestProductQuery } = search;
  // The copy writes "developer"/"development" and "examiner"-style words, never
  // the bare verbs "develop" or "examine", yet those verbs find products by
  // substring, so a visitor who misspells the verb gets the hint instead of an
  // empty grid (the behaviour-search-base-form-typos fixture measures this).
  for (const [typo, fixed] of [
    ["devlop", "develop"],
    ["deevlop", "develop"],
    ["exaine", "examine"],
    ["exmaine", "examine"],
  ]) {
    assert.deepEqual(filterProductsByQuery(products, typo), [], `"${typo}" alone finds nothing`);
    const hint = suggestProductQuery(products, typo);
    assert.equal(hint?.query, fixed, `"${typo}" suggests "${fixed}"`);
    assert.ok(hint.products.length > 0 && hint.products.length < products.length);
    assert.deepEqual(hint.products, filterProductsByQuery(products, fixed));
  }
});

test("did-you-mean: two slips in a long catalogue word are corrected", () => {
  const { suggestProductQuery } = search;
  // A typed word of 7+ letters that is two edits (a neighbour swap counts as
  // one) from a written catalogue word of 8+ letters with the same first
  // letter gets the hint when no word is one edit away (the
  // behaviour-search-two-slip-typos fixture measures this).
  for (const [typo, fixed] of [
    ["archtecure", "architecture"],
    ["comlince", "compliance"],
    ["autmaion", "automation"],
    ["sovregin", "sovereign"],
    ["intgraiton", "integration"],
    ["eduatoin", "education"],
    ["devloepr", "developer"],
    ["deuschand", "deutschland"],
  ]) {
    assert.deepEqual(filterProductsByQuery(products, typo), [], `"${typo}" alone finds nothing`);
    const hint = suggestProductQuery(products, typo);
    assert.equal(hint?.query, fixed, `"${typo}" suggests "${fixed}"`);
    assert.ok(hint.products.length > 0 && hint.products.length < products.length);
    assert.deepEqual(hint.products, filterProductsByQuery(products, fixed));
  }
  // Ordinary words that are not in the catalogue stay without a hint.
  for (const word of ["painting", "printing", "chocolate", "restaurant", "everything", "pineapple"]) {
    assert.equal(suggestProductQuery(products, word), null, `"${word}" gets no hint`);
  }
  assert.equal(suggestProductQuery(products, "azure archtecure")?.query, "azure architecture");
});

test("product grid lists the did-you-mean products under an explicit hint", () => {
  const grid = readFileSync(resolve(root, "components/product-grid.tsx"), "utf8");
  assert.match(grid, /suggestProductQuery\(categoryProducts, query\)/);
  assert.match(grid, /const shownProducts = suggestion \? suggestion\.products : filteredProducts;/);
  assert.match(grid, /\{shownProducts\.map\(\(product\) => \(\s*<ProductCard key=\{product.slug\} product=\{product\}/);
  assert.match(grid, /Showing results for/);
  assert.match(grid, /data-testid="product-search-suggestion"[\s\S]*?onClick=\{\(\) => updateQuery\(suggestion\.query\)\}/);
});

test("search matches the category tab and status badge shown on each card", () => {
  const names = (list) => list.map((p) => p.name).sort();
  const withLabel = (key, label) => products.filter((p) => p[key] === label);
  const live = withLabel("status", "Live");
  const inDevelopment = withLabel("status", "In development");
  const education = withLabel("category", "Education");
  assert.ok(live.length > 1 && inDevelopment.length > 1 && education.length > 1, "catalogue carries the labels");

  // "live" lists every Live product. Eszett (In development) still matches
  // through its copy ("lives on your phone"): substring match, copy unchanged.
  const liveHits = filterProductsByQuery(products, "live");
  for (const p of live) assert.ok(liveHits.includes(p), `"live" lists ${p.name}`);
  assert.ok(liveHits.length < products.length, `"live" does not list every product`);
  assert.ok(!liveHits.some((p) => p.name === "Forge"), `"live" leaves out an In development product with no "live" in its copy`);

  // "in development" lists exactly the In development products, with no did-you-mean fallback.
  assert.deepEqual(names(filterProductsByQuery(products, "in development")), names(inDevelopment));
  assert.equal(search.suggestProductQuery(products, "in development"), null);
  assert.deepEqual(names(filterProductsByQuery(products, "In Development")), names(inDevelopment));

  // A category tab name lists every product in that category.
  const educationHits = filterProductsByQuery(products, "education");
  for (const p of education) assert.ok(educationHits.includes(p), `"education" lists ${p.name}`);
  for (const category of new Set(products.map((p) => p.category))) {
    const hits = filterProductsByQuery(products, category.toLowerCase());
    for (const p of withLabel("category", category)) assert.ok(hits.includes(p), `"${category}" lists ${p.name}`);
  }

  // Nonsense still finds nothing.
  assert.deepEqual(filterProductsByQuery(products, "zzqxnosuch"), []);
  assert.equal(search.suggestProductQuery(products, "zzqxnosuch"), null);
});

test("a plural query word lists the same products, in the same order, as its singular", () => {
  const names = (q) => filterProductsByQuery(products, q).map((p) => p.name);
  for (const [plural, singular] of [
    ["languages", "language"],
    ["educations", "education"],
    ["germanies", "germany"],
    ["germans", "german"],
    ["trainings", "training"],
  ]) {
    assert.ok(names(singular).length > 0, `"${singular}" finds something`);
    assert.deepEqual(names(plural), names(singular), `"${plural}" lists what "${singular}" lists`);
  }

  // The words as typed still match: "assets", "tools" and "access" are in the copy.
  assert.ok(names("assets").includes("Azure Draw.io Assets"));
  assert.ok(names("tools").includes("EDMX Tools"));
  assert.ok(names("access").length > 0, `"access" (ends in ss) still matches as typed`);

  // A plural ending on nonsense still finds nothing, and one nonsense word still empties the AND match.
  for (const q of ["zzqxnosuchs", "zzqxnosuchies", "azures zzqxnosuch"]) {
    assert.deepEqual(names(q), [], `"${q}" finds nothing`);
  }
  assert.ok(names("azures").length < products.length, `"azures" does not list every product`);
});

// docs/features/hive-product-entry.md: the product is named Hive and its site
// is hivefleet.dev, so a visitor may type either, or what the product is.
test("Hive is found by its name, its domain and what it is: 'hive', 'hivefleet', 'agent harness', 'open source'", () => {
  const slugsFor = (q) => filterProductsByQuery(products, q).map((p) => p.slug);
  for (const q of [
    "hive",
    "Hive",
    "hivefleet",
    "hivefleet.dev",
    "agent harness",
    "coding agents",
    "ai agents",
    "open source",
    "opensource",
    "open-source",
  ]) {
    const result = slugsFor(q);
    assert.ok(result.includes("hive"), `"${q}" finds Hive: got ${result.join(", ")}`);
    assert.ok(result.length < products.length, `"${q}" does not return the whole catalogue`);
  }
  assert.equal(slugsFor("hive")[0], "hive", `"hive" lists Hive first: it is the name`);
  assert.ok(slugsFor("developer tools").includes("hive"), `"developer tools" lists Hive: it is in that category`);
  // Hive's copy must not make these words find something (see the umlaut test above).
  for (const q of ["true", "queue"]) assert.deepEqual(slugsFor(q), [], `"${q}" still finds nothing`);
});

// docs/memory/2026-12-03-evolve-fixture-search-word-family.md: a visitor types the
// verb or adjective of a word the catalogue writes only as a noun.
test("word family: 'automate', 'secure', 'educate' suggest the copy noun and its product", () => {
  const { suggestProductQuery } = search;
  for (const [q, noun, name] of [
    ["automate", "automation", "Hive"],
    ["secure", "security", "Azure Compliance Matrix"],
    ["educate", "education", "Leben in Deutschland"],
  ]) {
    assert.deepEqual(filterProductsByQuery(products, q), [], `"${q}" has no direct match`);
    const suggestion = suggestProductQuery(products, q);
    assert.equal(suggestion?.query, noun, `"${q}" suggests "${noun}"`);
    assert.ok(suggestion.products.some((p) => p.name === name), `"${q}" suggests ${name}`);
    assert.ok(suggestion.products.length < products.length, `"${q}" does not suggest the whole catalogue`);
  }
  // A base verb whose -ing form drops the "e" matches that -ing word directly
  // (it was only offered as a hint before, and before that as the bare stem
  // "pric", "advertis"), so the product is listed with no hint needed.
  for (const [q, name] of [
    ["price", "Eszett"],
    ["advertise", "Eszett"],
    ["code", "Hive"],
  ]) {
    const found = filterProductsByQuery(products, q);
    assert.ok(found.some((p) => p.name === name), `"${q}" lists ${name}: ${found.map((p) => p.name)}`);
    assert.equal(suggestProductQuery(products, q), null, `"${q}" needs no hint`);
  }
  const coders = [{ name: "Harness", description: "Agents for coding on your machine" }];
  assert.equal(filterProductsByQuery(coders, "code").length, 1, `"code" finds "coding"`);
  // "code" still does not match the inside of "encoding" (Developer Tools).
  assert.deepEqual(filterProductsByQuery(products, "code").map((p) => p.slug), ["hive"]);
  // A word whose "e" follows a vowel or another "e" keeps it: no -ing form.
  const blues = [{ name: "Paint", description: "Bluing and fring the paint" }];
  assert.equal(filterProductsByQuery(blues, "blue").length, 0, `"blue" does not match "bluing"`);
  assert.equal(filterProductsByQuery(blues, "free").length, 0, `"free" does not match "fring"`);
  // Synthetic: "station" is too short a stem to give "state", so nothing is offered.
  const catalogue = [{ name: "Radio", description: "A weather station" }];
  assert.equal(suggestProductQuery(catalogue, "state"), null, `"state" is not offered "station"`);
});

test("a typed word of 3+ letters matches the start of a copy word, not the inside of one: '.net', 'coding', 'source'", () => {
  const slugs = (q) => filterProductsByQuery(products, q).map((p) => p.slug);
  // EDMX Tools' ".NET" chip, not Eszett's "internet".
  assert.deepEqual(slugs(".net"), ["edmx-tools"]);
  assert.deepEqual(slugs(".NET"), ["edmx-tools"]);
  assert.deepEqual(slugs("net"), ["edmx-tools"]);
  // Hive's "Coding Assistant" chip, not Developer Tools' "encoding".
  assert.deepEqual(slugs("coding"), ["hive"]);
  // Hive's "Open Source" chip, not Leben in Deutschland's "resources".
  assert.ok(slugs("source").includes("hive"));
  assert.ok(!slugs("source").includes("leben-in-deutschland"), `"source" does not list Leben in Deutschland: ${slugs("source")}`);
  assert.deepEqual(slugs("open source"), ["hive"]);
  // Search as you type still finds a word by its first letters.
  assert.ok(slugs("dev").includes("developer-tools"));
  assert.ok(slugs("dev").includes("edmx-tools"));
  assert.deepEqual(slugs("azu"), ["azure-drawio-assets", "azure-compliance-matrix"]);
  assert.ok(slugs("doc").includes("fachsprachprufung"), "'doc' finds 'doctors'");
  assert.ok(slugs("secur").includes("azure-compliance-matrix"));
  // A name typed joined, and German compound parts, still match.
  assert.deepEqual(slugs("edmxtools"), ["edmx-tools"]);
  assert.ok(slugs("prufung").includes("fachsprachprufung"), "'prufung' finds 'Fachsprachprüfung'");
  assert.ok(slugs("buergeramt").includes("eszett"));
  // A camel-case word is also matched from its inner capital: 'daf' finds 'TestDaF'.
  assert.ok(slugs("daf").length > 0, "'daf' finds TestDaF");

  // Synthetic: inside a word never matches, a word start does (after punctuation too).
  const catalogue = [
    { name: "Web", description: "Works on the internet, with encoding and resources" },
    { name: "Lib", description: "A .NET library for coding, open source", tags: ["On-device"] },
  ];
  const names = (q) => filterProductsByQuery(catalogue, q).map((p) => p.name);
  assert.deepEqual(names(".net"), ["Lib"]);
  assert.deepEqual(names("coding"), ["Lib"]);
  assert.deepEqual(names("source"), ["Lib"]);
  assert.deepEqual(names("device"), ["Lib"]);
  assert.deepEqual(names("inter"), ["Web"]);
  assert.deepEqual(names("ternet"), []);
  assert.equal(matchesProductQuery(catalogue[0], "coding"), false);
  assert.equal(matchesProductQuery(catalogue[1], "coding"), true);
});

// PR #74 (archive B-044), carried to main as a7ee3b9: short acronyms match only as whole copy words.
test("'ai' and 'sso' list only products whose copy holds them as a whole word: EDMX Tools is not an AI or SSO product", () => {
  // Every real result for an acronym holds it as a whole word (or its plural) of its copy.
  const wholeWord = (p, q) =>
    new RegExp(`(^|[^\\p{L}\\p{N}])${q}s?([^\\p{L}\\p{N}]|$)`, "iu").test(JSON.stringify(p).replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2"));
  for (const q of ["ai", "sso", "ml", "api"]) {
    for (const p of filterProductsByQuery(products, q)) {
      assert.ok(wholeWord(p, q), `"${q}" must not list ${p.name}, whose copy holds it only inside a longer word`);
    }
  }
  // EDMX Tools holds "ai" in "straightforward" and "sso" in "associations", and neither as a word.
  const edmx = products.find((p) => p.name === "EDMX Tools");
  assert.ok(edmx, "catalogue still lists EDMX Tools");
  assert.ok(!filterProductsByQuery(products, "ai").includes(edmx), "'ai' must not list EDMX Tools");
  assert.ok(!filterProductsByQuery(products, "sso").includes(edmx), "'sso' must not list EDMX Tools");
  assert.deepEqual(filterProductsByQuery(products, "sso"), [], "no product mentions single sign-on today");

  // Valid results stay: every product tagged or categorised AI is listed for "ai" and "AI".
  const aiLabelled = products.filter((p) => [...p.tags, p.category].some((t) => /(^|\s)ai$/i.test(t)));
  assert.ok(aiLabelled.length >= 3, "catalogue has AI-labelled products");
  for (const q of ["ai", "AI"]) {
    const result = filterProductsByQuery(products, q);
    for (const p of aiLabelled) assert.ok(result.includes(p), `"${q}" lists ${p.name}`);
  }
  assert.ok(filterProductsByQuery(products, "api").includes(edmx), "'api' still finds EDMX Tools through OpenAPI");

  // Synthetic catalogue: whole word, plural and camel case match; inside a word does not.
  const catalogue = [
    { name: "Plain", description: "Straightforward schema associations" },
    { name: "Sign", description: "Adds SSO to every app" },
    { name: "Plural", description: "Ships two SSOs and some AIs" },
    { name: "Camel", description: "Reads OpenAPI files" },
  ];
  assert.deepEqual(filterProductsByQuery(catalogue, "sso").map((p) => p.name), ["Sign", "Plural"]);
  assert.deepEqual(filterProductsByQuery(catalogue, "ai").map((p) => p.name), ["Plural"]);
  assert.deepEqual(filterProductsByQuery(catalogue, "api").map((p) => p.name), ["Camel"]);
});

test("a typed or pasted web address lists that product first, and only the products at that host", () => {
  const bySlug = (slug) => products.find((p) => p.slug === slug);
  const cases = [
    ["amistio.com", "amistio"],
    ["https://www.lebenindeutschland.org/", "leben-in-deutschland"],
    ["edmx.lamplitlabs.com", "edmx-tools"],
    ["fachsprachtrainer", "fachsprachprufung"],
    ["fachsprachtrainer.de", "fachsprachprufung"],
    ["www.fachsprachtrainer.de/impressum", "fachsprachprufung"],
    ["\"Amistio.com.\"", "amistio"],
    ["HIVEFLEET.DEV", "hive"],
  ];
  for (const [query, slug] of cases) {
    const target = bySlug(slug);
    assert.ok(target, `catalogue still lists ${slug}`);
    const result = filterProductsByQuery(products, query);
    assert.equal(result[0], target, `"${query}" puts ${target.name} first (got ${result.map((p) => p.slug).join(",")})`);
    for (const p of result) assert.ok(matchesProductQuery(p, query), `${p.name} listed for "${query}" also matches it`);
  }
  // An address lists exactly the products at that host.
  for (const query of ["amistio.com", "https://www.lebenindeutschland.org/", "edmx.lamplitlabs.com"]) {
    assert.equal(filterProductsByQuery(products, query).length, 1, `"${query}" lists one product`);
  }
  // A top-level or shared parent domain is not every product's address.
  for (const query of ["com", "lamplitlabs"]) {
    assert.ok(filterProductsByQuery(products, query).length < products.length, `"${query}" does not list every product`);
  }
  // A query that is not a product's address searches the copy as before.
  assert.deepEqual(filterProductsByQuery(products, "nosuchsite.example"), []);
  assert.ok(filterProductsByQuery(products, "draw.io").includes(bySlug("azure-drawio-assets")), "draw.io still finds Draw.io copy");

  // Synthetic catalogue: hosts come from url and websiteUrl, "www." is ignored.
  const catalogue = [
    { name: "One", description: "First", url: "https://www.one.example" },
    { name: "Two", description: "Mentions one.example in its copy", websiteUrl: "https://two.example/" },
    { name: "Sub", description: "Third", url: "https://sub.parent.example" },
  ];
  assert.deepEqual(filterProductsByQuery(catalogue, "one.example").map((p) => p.name), ["One"]);
  assert.deepEqual(filterProductsByQuery(catalogue, "http://two.example/pricing").map((p) => p.name), ["Two"]);
  assert.deepEqual(filterProductsByQuery(catalogue, "two").map((p) => p.name), ["Two"]);
  assert.deepEqual(filterProductsByQuery(catalogue, "parent").map((p) => p.name), [], "a subdomain's parent is not a site name");
});

// Retired on 2027-01-02 (docs/features/kenntnistrainer-retirement.md).
test("searching a retired product's name or address lists no product", () => {
  for (const query of ["kenntnistrainer", "Kenntnistrainer", "kenntnistrainer.de", "https://www.kenntnistrainer.de/"]) {
    assert.deepEqual(filterProductsByQuery(products, query).map((p) => p.slug), [], `"${query}" lists nothing`);
  }
});

test("request words are dropped only when the full query finds nothing: 'show me azure', 'help with compliance'", () => {
  const { suggestProductQuery } = search;
  const slugs = (q) => filterProductsByQuery(products, q).map((p) => p.slug);
  const sorted = (list) => [...list].sort();

  // A request around a term lists exactly what the bare term lists, in the same order.
  assert.ok(slugs("azure").length > 0);
  assert.deepEqual(slugs("show me azure"), slugs("azure"));
  assert.ok(slugs("help with compliance").includes("azure-compliance-matrix"));
  assert.deepEqual(slugs("help with compliance"), slugs("compliance"));
  assert.deepEqual(slugs("education please"), slugs("education"));
  // The grid shows no "did you mean" line when the fallback finds products.
  assert.equal(suggestProductQuery(products, "show me azure"), null);
  assert.equal(suggestProductQuery(products, "help with compliance"), null);

  // A word that is not a request word is never dropped.
  assert.deepEqual(slugs("find azure zzqxnosuch"), []);
  assert.deepEqual(slugs("azure zzqxnosuch"), []);
  assert.deepEqual(slugs("show me zzqxnosuch"), []);
  assert.deepEqual(slugs("help with zzqxnosuch"), []);

  // A query of request words only keeps its strict word-by-word result.
  const strict = (q) => products.filter((p) => matchesProductQuery(p, q)).map((p) => p.slug);
  assert.deepEqual(sorted(slugs("show me")), sorted(strict("show me")));

  // Single letters are not request words: "i want ai" keeps "ai", so
  // everything it lists is an AI product.
  assert.ok(slugs("i want ai").length > 0);
  for (const slug of slugs("i want ai")) assert.ok(slugs("ai").includes(slug), `${slug} matches "ai"`);
});

test("request words at the edges of a query never narrow it: 'find azure', 'i want azure', 'show me german'", () => {
  const slugs = (q) => filterProductsByQuery(products, q).map((p) => p.slug);

  // A request word that also appears in some product's copy must not turn the
  // search into "the term AND the request word": the visitor asked for the term.
  assert.ok(slugs("azure").length > 1);
  assert.deepEqual(slugs("find azure"), slugs("azure"));
  assert.deepEqual(slugs("i want azure"), slugs("azure"));
  assert.deepEqual(slugs("show me azure"), slugs("azure"));
  assert.deepEqual(slugs("azure please"), slugs("azure"));
  assert.ok(slugs("german").length > 1);
  assert.deepEqual(slugs("show me german"), slugs("german"));
  assert.deepEqual(slugs("find german"), slugs("german"));
  assert.deepEqual(slugs("i want german please"), slugs("german"));

  // Only the edges are trimmed: a word that is not a request word still has to match.
  assert.deepEqual(slugs("find azure zzqxnosuch"), []);
  assert.deepEqual(slugs("show me zzqxnosuch"), []);
  // Single letters are not request words on their own: "i want ai" keeps "ai".
  assert.deepEqual(slugs("i want ai"), slugs("ai"));
});

test("a whole sentence asks for its subject: 'what do you have for developers', 'can you show me azure'", () => {
  const slugs = (q) => filterProductsByQuery(products, q).map((p) => p.slug);
  for (const [sentence, term] of [
    ["what do you have for developers", "developers"],
    ["do you have something for german", "german"],
    ["does anything here help with compliance", "compliance"],
    ["can you show me azure", "azure"],
    ["could you find azure", "azure"],
    ["hi, anything for azure?", "azure"],
    ["hello, do you have anything for german?", "german"],
  ]) {
    assert.ok(slugs(term).length > 0, `"${term}" finds something`);
    assert.deepEqual(slugs(sentence), slugs(term), sentence);
  }
  // A word the visitor meant still has to match.
  assert.deepEqual(slugs("do you have zzqxnosuch"), []);
  assert.deepEqual(slugs("can you show me azure zzqxnosuch"), []);
});

test("a word for what every product is never empties the grid: 'german app', 'software for developers'", () => {
  const { suggestProductQuery } = search;
  const slugs = (q) => filterProductsByQuery(products, q).map((p) => p.slug);
  for (const [query, term] of [
    ["germany app", "germany"],
    ["software for developers", "developers"],
    ["greeting cards website", "greeting cards"],
    ["i need an app for compliance", "compliance"],
    ["ai product", "ai"],
  ]) {
    assert.ok(slugs(term).length > 0, `"${term}" finds something`);
    assert.deepEqual(slugs(query), slugs(term), query);
    assert.equal(suggestProductQuery(products, query), null, `"${query}" needs no hint`);
  }

  // Where the copy uses the word it still narrows, as before.
  const strict = (q) => products.filter((p) => matchesProductQuery(p, q)).map((p) => p.slug);
  for (const query of ["developer tools", "tools", "app"]) {
    assert.ok(strict(query).length > 0, `"${query}" matches the copy`);
    assert.deepEqual([...slugs(query)].sort(), strict(query).sort(), query);
  }

  // The subject still has to match, and a kind word alone is never dropped.
  for (const query of ["zzqxnosuch app", "app for zzqxnosuch", "azure zzqxnosuch tools"]) {
    assert.deepEqual(slugs(query), [], query);
  }
  for (const kind of ["software", "website", "program", "products"]) {
    assert.ok(slugs(kind).length < products.length, `"${kind}" does not list everything`);
  }
});

test("'medicine' finds what 'medical' finds", () => {
  const slugs = (q) => filterProductsByQuery(products, q).map((p) => p.slug);
  for (const [query, same] of [["medicine", "medical"], ["medicine exam", "medical exam"], ["german medicine", "german medical"]]) {
    assert.ok(slugs(same).includes("fachsprachprufung"), same);
    assert.deepEqual(slugs(query), slugs(same), query);
  }
  assert.deepEqual(slugs("medicine zzqxnosuch"), []);
});

test("a word from an in-development product's roadmap note finds it: 'android', 'google play'", () => {
  const slugs = (q) => filterProductsByQuery(products, q).map((p) => p.slug);
  const eszett = products.find((p) => p.slug === "eszett");
  assert.ok(eszett?.roadmapNote, "Eszett has a roadmap note");

  // The note says "The Android app is in internal testing on Google Play".
  assert.ok(slugs("android").includes("eszett"), "'android' lists eszett");
  assert.ok(slugs("google play").includes("eszett"), "'google play' lists eszett");
  assert.ok(slugs("android").length < products.length, "'android' does not list everything");

  // The note is matched as whole words only: "web" is not "website".
  assert.ok(!slugs("web").includes("eszett"), "'web' does not list eszett");

  // Every word must still match.
  assert.deepEqual(slugs("zzqxnosuch android"), []);
});

test("an audience card's name finds the products that card links to: 'friends and family', 'future citizens'", () => {
  // The homepage grid searches the products with their audience names
  // (components/home/products-section.tsx passes withAudienceNames(products)).
  const enriched = withAudienceNames(products);
  const slugs = (q) => filterProductsByQuery(enriched, q).map((p) => p.slug);
  const developers = audiences.find((a) => a.name === "Engineering teams").slugs;
  assert.equal(developers.length, 6, "the Engineering teams card links to six products");

  assert.deepEqual(slugs("friends and family"), ["amistio"]);
  assert.ok(slugs("friends").includes("amistio"), "'friends' lists amistio");
  assert.ok(slugs("family").includes("amistio"), "'family' lists amistio");
  assert.deepEqual(slugs("future citizens"), ["leben-in-deutschland"]);
  assert.deepEqual([...slugs("engineering teams")].sort(), [...developers].sort());
  assert.deepEqual(slugs("zzqxnosuch family"), [], "every word must still match");

  // Whole words only: a word start does not reach into a card's name.
  const plain = (q) => filterProductsByQuery(products, q).map((p) => p.slug);
  for (const q of ["famil", "citiz", "engineer"]) assert.deepEqual(slugs(q), plain(q), `'${q}' finds what it found without the card names`);

  // The plain catalogue, without the card names, is searched as before.
  assert.ok(!filterProductsByQuery(products, "future citizens").some((p) => p.slug === "leben-in-deutschland"));

  // The grid's wiring.
  const section = readFileSync(resolve(root, "components/home/products-section.tsx"), "utf8");
  assert.match(section, /const catalogue = withAudienceNames\(products\)/);
  assert.match(section, /<ProductGrid products=\{catalogue\} \/>/);
});

test("a half-typed word lists the products whose labels start with it first, and none through a word gap", () => {
  const slugs = (q) => filterProductsByQuery(products, q).map((p) => p.slug);

  // "for Germany" and "for Goethe" are not "forge" half typed.
  assert.deepEqual(slugs("forg"), ["light"]);
  assert.deepEqual(slugs("forge"), ["light"]);

  // The product with the label comes before those that only mention the word.
  assert.equal(slugs("lang")[0], "fachsprachprufung", "tag Language");
  assert.equal(slugs("card")[0], "amistio", "tag Cards");
  assert.deepEqual(slugs("germ").slice(0, 2).sort(), ["eszett", "leben-in-deutschland"]);
  // "deve" is on its way to Developer Tools, not to the "In development" badge.
  assert.deepEqual(slugs("deve").slice(0, 3).sort(), ["developer-tools", "edmx-tools", "hive"]);
  // The finished word keeps the same two products first.
  assert.deepEqual(slugs("german").slice(0, 2), ["eszett", "leben-in-deutschland"]);

  // Ranking adds and removes nothing.
  assert.ok(slugs("lang").includes("light"), "'lang' still lists products that mention language");

  // Names and tags typed joined are still found while half typed, and whole
  // words of the copy typed joined are still found.
  assert.equal(slugs("edmxto")[0], "edmx-tools");
  assert.equal(slugs("azuredrawioas")[0], "azure-drawio-assets");
  const copy = [{ name: "Zeta", description: "Runs in your private cloud." }];
  assert.equal(filterProductsByQuery(copy, "privatecloud").length, 1);
  assert.equal(filterProductsByQuery(copy, "privateclo").length, 0);
});

test("the words printed on a product card find that product", () => {
  const names = (query) => filterProductsByQuery(products, query).map((p) => p.name);
  for (const p of products) {
    assert.ok(p.task, `${p.name} has a card line`);
    for (const word of p.task.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3)) {
      assert.ok(names(word).includes(p.name), `"${word}" lists ${p.name}, whose card says "${p.task}"`);
    }
    assert.ok(names(p.task).includes(p.name), `the whole card line of ${p.name} lists it`);
  }
  assert.ok(names("patient conversations").includes("Fachsprachprüfung"));
  assert.ok(names("create cards").includes("Amistio"));

  // The card shows the same field that search reads.
  const grid = readFileSync(resolve(root, "components/product-grid.tsx"), "utf8");
  assert.match(grid, /\{product\.task \?\? product\.title\}/);
});

test("a match in the card line ranks like the description, below names and tags", () => {
  const catalogue = [
    { name: "Alpha", description: "Something else.", task: "Sketch a map." },
    { name: "Beta", description: "Sketch a plan." },
    { name: "Gamma", description: "Something else.", tags: ["Sketch"] },
    { name: "Sketch Pad", description: "Something else." },
  ];
  assert.deepEqual(
    filterProductsByQuery(catalogue, "sketch").map((p) => p.name),
    ["Sketch Pad", "Gamma", "Alpha", "Beta"],
  );
});

test("everyday other names: 'naturalisation' finds the citizenship test, 'invite' the invitation cards", () => {
  const slugs = (q) => filterProductsByQuery(products, q).map((p) => p.slug);

  // Each name lists exactly what the catalogue's own word lists.
  for (const [name, word, slug] of [
    ["naturalisation", "citizenship", "leben-in-deutschland"],
    ["naturalization", "citizenship", "leben-in-deutschland"],
    ["naturalisation test", "citizenship test", "leben-in-deutschland"],
    ["naturalization test", "citizenship test", "leben-in-deutschland"],
    ["invite", "invitation", "amistio"],
    ["invites", "invitations", "amistio"],
    ["invite card", "invitation card", "amistio"],
  ]) {
    assert.ok(slugs(name).includes(slug), `'${name}' lists ${slug}`);
    assert.deepEqual(slugs(name), slugs(word), `'${name}' lists what '${word}' lists`);
  }

  // Only the whole word is another name, and every word must still match.
  for (const q of ["nature", "natural", "naturalisation azure", "invite zzqxnosuch"]) {
    assert.deepEqual(slugs(q), [], `'${q}' lists nothing`);
  }
});

test("'guid' finds the tool 'uuid' finds, and still the copy that says 'guide'", () => {
  const slugs = (q) => filterProductsByQuery(products, q).map((p) => p.slug);
  assert.deepEqual(slugs("guid generator"), ["developer-tools"]);
  assert.deepEqual(slugs("guid generator"), slugs("uuid generator"));
  // The grid filters while a visitor is still typing "guide".
  for (const slug of [...slugs("uuid"), ...slugs("guide")]) {
    assert.ok(slugs("guid").includes(slug), `'guid' lists ${slug}`);
  }
});

test("a typo under a category tab offers the correction that only other tabs match", () => {
  const { suggestProductQuery } = search;
  const ai = products.filter((p) => p.category === "AI");
  assert.equal(suggestProductQuery(ai, "drawoi"), null, "nothing under AI corrects it");
  assert.equal(suggestProductQuery(products, "drawoi")?.query, "drawio");
  const grid = readFileSync(resolve(root, "components/product-grid.tsx"), "utf8");
  assert.match(grid, /!suggestion &&\s+activeCategory !== "All"\s+\? suggestProductQuery\(products, query\)/);
  assert.match(grid, /data-testid="product-search-suggestion-all-categories"/);
});
