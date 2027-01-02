/**
 * Free-text filter for the product grid. Case-insensitive, diacritic-folded
 * match on name, title (the tagline on each product's detail page), task (the
 * line printed under the name on each card), description, tags and
 * longDescription (the fuller body copy on the detail page) and highlights (the
 * "Key Features" titles and descriptions on the detail page), category (the
 * tab a product sits under, e.g. "Education") and status (the badge on each
 * card, "Live" or "In development"), and the roadmap note (the line shown
 * beside the "In development" badge on the detail page, e.g. "The Android app
 * is in internal testing on Google Play"; matched as whole words only, so
 * "android" finds it but "web" does not match its "website"), and the names of
 * the audiences for the product (lib/audiences.ts,
 * e.g. "Friends and family", "Future citizens", "Engineering teams"; also
 * whole words only), so a user can type "ai", "AI Agents",
 * part of a tool's name, a word that only appears on the detail page (e.g.
 * "doctors") or a label they see on the page ("education", "in development")
 * instead of hunting through category tabs.
 * Several products use German/accented vocabulary (e.g. "Fachsprachprüfung",
 * "Einbürgerungstest"); folding diacritics lets a visitor who types the
 * plain-ASCII spelling ("prufung") still find the product. Letters that NFD
 * does not split into base + accent are spelled out too (ß→ss, æ→ae, ø→o,
 * đ→d, ł→l), so "strasse" finds copy that says "Straße". A field with ä, ö
 * or ü is also matched with them spelled out the German way (ae, oe, ue), so
 * "fachsprachpruefung", "einbuergerungstest" and "buergeramt" find their
 * products too. Blank queries match everything, and so does a query that is
 * only punctuation.
 *
 * Quotes, brackets and sentence punctuation around a query word are ignored:
 * '"Eszett"', "(AI)", "azure?" and "edmx tools." find what the bare words
 * find. Marks inside a word ("draw.io") are kept.
 *
 * A query word of 5+ letters ending in -ing or -ed also matches its base verb
 * (see wordForms), so "learning", "tested" and "developing" find what
 * "learn", "test" and "develop" find.
 *
 * A few everyday other names match as the catalogue's own word (see
 * OTHER_NAMES): "dotnet", "xmas", "bday", "smartphone", "on-premises",
 * "physician", "medicine", "marriage", "programmer", "naturalisation" (or
 * "naturalization") and "invite" list what ".net", "christmas", "birthday",
 * "phone", "on-prem", "doctor", "medical", "wedding", "developer",
 * "citizenship" and "invitation" list. "guid" lists what "uuid" lists, and
 * still "guide" and "guided" as typed.
 *
 * Punctuation inside the copy is optional for the visitor: each field is also
 * matched with every character that is not a letter, digit or whitespace
 * removed, so "drawio" finds "Draw.io", "ondevice" finds "On-device" and
 * "selfhosted" finds "self-hosted". The punctuated spelling still matches the
 * original field. Each field is matched a third time with spaces removed as
 * well, so a product name typed joined, the way it appears in a hashtag
 * ("edmxtools", "azuredrawioassets", "azurecompliancematrix"), still finds it.
 * A match that runs across a word gap counts only when it starts at the
 * start of a word and, outside the name and the tags, ends at the end of one
 * ("forge" is not found in "for Ge|rmany"): "agets" is not found inside
 * "langu|age t|utor" and
 * "assts" not inside "schem|as st|raightforward", so those typos get the
 * did-you-mean correction ("agents", "assets") instead of an unrelated hit.
 *
 * Multi-word queries are matched word by word: the folded query is split on
 * whitespace and hyphens (so a product's URL slug such as
 * "leben-in-deutschland" or "azure-compliance-matrix" is searched as its
 * words) and on the marks that join two labels in menus and file names - "/",
 * ",", "+", "&", ";", "|" and "_" - so "azure/security", "compliance,azure",
 * "dotnet+odata" and "azure_compliance" find what the two words typed with a
 * space find. Dots and colons do not split, so "draw.io", ".net" and web
 * addresses keep working. A product matches when EVERY word is a substring of at least
 * one of those fields (AND, not OR). So "Security Azure" finds Azure
 * Compliance Matrix even though the words come from different chips and in a
 * different order, while "Azure zzqxnosuch" finds nothing. A query word of
 * 3+ letters matches where a word of the copy starts, not inside a longer
 * word (see MIN_WORD_START_LENGTH): ".net" finds the ".NET" chip but not
 * "internet", "coding" not "encoding", while "dev" and "azu" still find
 * "Developer" and "Azure" as the visitor types. German compound words are the
 * exception: "prufung" still finds "Fachsprachprüfung". A word that ends in an
 * English plural ending also matches without it ("languages" finds the
 * "Language" chip, "germanies" finds "Germany"), and ranks the same way, so a
 * plural lists the products its singular lists in the same order.
 *
 * The one exception to AND: a query whose words hold a whole-word "or", "vs"
 * or "versus" with words on both sides ("hive or amistio", "education or
 * azure", "hive vs eszett") is searched one side at a time, and when every
 * side finds at least one product the grid lists them all - the first side's
 * ranked products, then the ones later sides add, each once. When a side
 * finds nothing ("azure or zzqxnosuch") the whole query is searched the AND
 * way, as before, so it still finds nothing. Words without one of those
 * connectors ("azure security", "azure and security") keep AND.
 *
 * A query that is a web address ("amistio.com", "https://www.lebenindeutschland.org/",
 * "edmx.lamplitlabs.com/docs") is read as its host: the products whose url or
 * websiteUrl has that host (without "www.") are listed, and only those. An
 * address no product has is searched as text. A lone word that is a product's
 * site name, the first label of a two-part host ("fachsprachtrainer" for
 * fachsprachtrainer.de), lists that product first.
 *
 * Results are ranked: products whose NAME contains more of the query words
 * come first (a name typed joined, "edmxtools", counts as a name match), so
 * typing "azure" or a tool's name puts that tool at the top
 * instead of below products that only mention the word in their description
 * or Key Features. Among products with the same number of name matches, those
 * whose labels - the tags (the chips on each card), the category (the tab it
 * sits under) and the status (the "Live" / "In development" badge) - exactly
 * match more of the query words come next, so "security" lists
 * Security-tagged products before products that only mention security in
 * their description, and "live" lists Live products before one whose copy
 * says it "lives on your phone". Products with a tag or category that starts
 * with the typed letters come after those ("lang" lists the Language chip's product
 * before products that only mention a language). The sort is stable, so
 * products that rank equally (and every product for a blank query) keep their
 * catalogue order.
 *
 * Keep this module free of npm imports: an evolve fixture imports it directly
 * with Node type stripping.
 */
export type SearchableProduct = {
  name: string;
  title?: string;
  // The line printed under the name on the card (lib/site-data.ts
  // Product.task). Matched and ranked like the description.
  task?: string;
  description: string;
  tags?: string[];
  longDescription?: string;
  highlights?: { title: string; description: string }[];
  category?: string;
  status?: string;
  // The note shown beside the "In development" badge on the detail page
  // (lib/site-data.ts Product.roadmapNote). Matched as whole words only, never
  // at a word start or inside a word, so "android" or "google play" finds the
  // product whose note says so while "web" does not match its "website".
  roadmapNote?: string;
  // The names of the audiences for the product
  // (lib/audiences.ts withAudienceNames), e.g. "Friends and family" for
  // Amistio. Matched as whole words only, never at a word start or inside a
  // word, so "family" or "engineering teams" finds the relevant products while
  // "eng" does not match its "Engineering".
  audiences?: string[];
  // The product's web address(es) (lib/site-data.ts Product). Not searched as
  // copy: a query that is an address is read as its host (see
  // webAddressHost), and a lone word that is a site's name ("amistio" for
  // amistio.com) lists that product first.
  url?: string;
  websiteUrl?: string;
};

// Letters NFD does not decompose into base + combining mark, spelled the way
// a visitor without the key types them ("strasse" for "Straße").
const LETTER_FOLDS: Record<string, string> = {
  ß: "ss",
  æ: "ae",
  ø: "o",
  đ: "d",
  ł: "l",
  œ: "oe",
  ð: "d",
  þ: "th",
};

function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[ßæøđłœðþ]/g, (letter) => LETTER_FOLDS[letter]);
}

// Punctuation that joins compound words in the copy ("Draw.io", "On-device",
// "self-hosted", "Encoder/Decoder", "A1–C2"). Each field is also matched with
// it removed, so a visitor who types "drawio" or "selfhosted" still finds it.
const JOINING_PUNCTUATION = /[^\p{L}\p{N}\s]+/gu;

// Everything that is not a letter or digit, spaces included: a field matched
// with these removed lets "edmxtools" find "EDMX Tools".
const NON_ALPHANUMERIC = /[^\p{L}\p{N}]+/gu;

// The folded query split into the words that must all match. Hyphens split
// like spaces, so a slug ("azure-compliance-matrix") is searched as its words,
// and so do the marks that join two labels ("azure/security",
// "compliance,azure", "dotnet+odata", "cards&invitations", "a;b", "a|b",
// "azure_compliance"). Dots and colons do not split: "draw.io", ".net" and
// web addresses are matched as typed.
// Marks at the start or end of a word are dropped, so a word typed in quotes,
// in brackets or with sentence punctuation ("\"Eszett\"", "(AI)", "azure?",
// "tools.") matches like the bare word. Inner marks stay, so "draw.io" is
// still matched as typed. A word that is only punctuation is dropped.
// A possessive finds what the plain word finds: the curly apostrophes a phone
// keyboard types (U+2018, U+2019), the modifier apostrophe (U+02BC) and the
// backtick read as a straight one, so "valentine’s day" matches like
// "valentine's day", and a final "'s" is dropped ("hive's", "hive's?" ->
// "hive"); a trailing apostrophe ("languages'") goes with the edge marks.
// Only query words change: the copy keeps its own apostrophes.
const APOSTROPHES = /[\u2018\u2019\u02bc`]/g;
const EDGE_MARKS = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

function queryWords(query: string): string[] {
  return fold(query)
    .replace(APOSTROPHES, "'")
    .split(/[\s\-/,+&;|_]+/)
    .map((word) =>
      word.replace(EDGE_MARKS, "").replace(/'s$/, "").replace(EDGE_MARKS, ""),
    )
    .filter(Boolean);
}

// A query typed or pasted as a web address ("amistio.com",
// "https://www.lebenindeutschland.org/", "edmx.lamplitlabs.com/docs"): an
// optional scheme, an optional "www.", a dotted host whose last label is
// letters, an optional port and an optional path, query or fragment. Read as
// its folded host without "www.", or null when the query is not an address.
// Marks around it (quotes, brackets, a closing full stop) are dropped first.
const WEB_ADDRESS =
  /^(?:[a-z][a-z0-9+.-]*:\/\/)?(?:www\.)?((?:[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+\p{L}{2,})(?::\d+)?(?:[/?#]\S*)?$/u;

function webAddressHost(query: string): string | null {
  const trimmed = fold(query)
    .trim()
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}/]+$/gu, "");
  const match = WEB_ADDRESS.exec(trimmed);
  return match ? match[1] : null;
}

// The folded hosts of a product's url and websiteUrl, without "www.".
function productHosts(product: SearchableProduct): string[] {
  const hosts: string[] = [];
  for (const address of [product.url, product.websiteUrl]) {
    if (!address) continue;
    try {
      const host = fold(new URL(address).hostname).replace(/^www\./, "");
      if (host && !hosts.includes(host)) hosts.push(host);
    } catch {
      // Not an absolute address: nothing to match.
    }
  }
  return hosts;
}

// The site names of a product: the first label of each two-part host
// ("fachsprachtrainer" for fachsprachtrainer.de, "hivefleet" for
// hivefleet.dev). A shared parent domain's subdomains (edmx.lamplitlabs.com)
// give none, so "lamplitlabs" does not pick every such product.
function productSiteNames(product: SearchableProduct): string[] {
  return productHosts(product)
    .map((host) => host.split("."))
    .filter((labels) => labels.length === 2)
    .map((labels) => labels[0]);
}

// German spells an umlaut out when the key is missing: "ü" as "ue", "ä" as
// "ae", "ö" as "oe". A field with an umlaut is also matched spelled that way,
// so "fachsprachpruefung" finds "Fachsprachprüfung". Only the copy side changes:
// folding the query ("ue" -> "u") would break "true", "queue" and "question".
const UMLAUT_SPELLINGS: Record<string, string> = { ä: "ae", ö: "oe", ü: "ue" };

function spellUmlauts(value: string): string {
  return fold(
    value
      .normalize("NFC")
      .toLowerCase()
      .replace(/[äöü]/g, (letter) => UMLAUT_SPELLINGS[letter])
  );
}

function rawFields(product: SearchableProduct): string[] {
  return [
    product.name,
    product.title ?? "",
    product.task ?? "",
    product.description,
    ...(product.tags ?? []),
    product.longDescription ?? "",
    ...(product.highlights ?? []).flatMap((h) => [h.title, h.description]),
    product.category ?? "",
    product.status ?? "",
  ];
}

function searchableText(product: SearchableProduct): string[] {
  const raw = rawFields(product);
  const fields = [
    ...raw.map(fold),
    ...raw
      .filter((field) => /[äöü]/i.test(field.normalize("NFC")))
      .map(spellUmlauts),
  ];
  return [
    ...fields,
    ...fields.map((field) => field.replace(JOINING_PUNCTUATION, "")),
  ];
}

// A field with every non-alphanumeric character removed, spaces included
// ("edmxtools" for "EDMX Tools"), and the offsets in it where a word of the
// field begins. A label (the name or a tag) may be typed joined and half
// finished ("edmxto"); body copy needs whole words (see matchesJoined).
type JoinedField = { text: string; wordStarts: Set<number>; label: boolean };

function joinedField(field: string, label = false): JoinedField {
  const words = field.split(NON_ALPHANUMERIC).filter(Boolean);
  const wordStarts = new Set<number>();
  let offset = 0;
  for (const word of words) {
    wordStarts.add(offset);
    offset += word.length;
  }
  return { text: words.join(""), wordStarts, label };
}

function joinedFields(product: SearchableProduct): JoinedField[] {
  const labels = searchableText({
    name: product.name,
    description: "",
    tags: product.tags,
  });
  return [
    ...labels.map((field) => joinedField(field, true)),
    ...searchableText(product).map((field) => joinedField(field)),
  ];
}

// Where a typed word of MIN_WORD_START_LENGTH letters or more may match: at
// the start of a word of the copy, not inside one. Matched anywhere, ".net"
// (EDMX Tools' chip) listed Eszett first through "internet", "coding"
// listed Developer Tools through "encoding" and "source" listed Leben in
// Deutschland through "resources". A prefix still matches, so search as you
// type ("dev", "azu", "doc") keeps working. Shorter words keep matching
// anywhere; short acronyms have their own whole-word rule (ACRONYMS).
const MIN_WORD_START_LENGTH = 3;

// The fields a word is matched against at word starts: the searchable fields,
// plus the tail of each camel-case word from every point where a lower-case
// letter meets a capital, so "daf" finds "TestDaF" and "api" "OpenAPI".
function wordStartFields(product: SearchableProduct): string[] {
  const tails: string[] = [];
  for (const field of rawFields(product)) {
    for (const word of field.split(/[^\p{L}\p{N}]+/u)) {
      for (let at = 1; at < word.length; at++) {
        if (/\p{Ll}/u.test(word[at - 1]) && /\p{Lu}/u.test(word[at])) {
          tails.push(fold(word.slice(at)));
        }
      }
    }
  }
  return [...searchableText(product), ...tails];
}

// Whether the form occurs in the field where a word of the field begins: at
// the start of the field or after a character that is not a letter or digit
// ("net" in ".net", "device" in "on-device", "draw.io" in "azure draw.io").
function matchesAtWordStart(field: string, form: string): boolean {
  for (
    let at = field.indexOf(form);
    at !== -1;
    at = field.indexOf(form, at + 1)
  ) {
    if (at === 0 || !/[\p{L}\p{N}]/u.test(field[at - 1])) return true;
  }
  return false;
}

// German joins nouns into one word, so a part of a compound is a word a
// visitor types: "prufung" finds "Fachsprachprüfung", "buergeramt" finds
// "Bürgeramt". The words of the copy written with ä, ö, ü or ß (the German
// ones in this catalogue), folded and with umlauts spelled out, are therefore
// still matched anywhere inside. English copy ("internet", "encoding") is not.
function germanWords(product: SearchableProduct): string[] {
  const words = new Set<string>();
  for (const field of rawFields(product)) {
    for (const word of field.normalize("NFC").split(/[^\p{L}\p{N}]+/u)) {
      if (!/[äöüß]/iu.test(word)) continue;
      words.add(fold(word));
      words.add(spellUmlauts(word));
    }
  }
  return [...words];
}

// A query word typed joined ("edmxtools") matches a joined field only where
// the match starts at the start of a word of the field. A match inside one
// word is already found by the plain fields, so this only decides matches
// that run across a word gap: without the rule, "agets" would hit
// "languagetutor" and "assts" would hit "schemasstraightforward", hiding the
// spelling suggestion for "agents" and "assets" behind an unrelated product.
// In body copy the match must also end where a word ends: the grid filters on
// every keystroke, and "forg" or "forge" on the way to Forge would otherwise
// list products whose copy says "for Germany". A name or a tag is matched half
// typed too, so "edmxto" keeps finding EDMX Tools.
function matchesJoined(joined: JoinedField, form: string): boolean {
  for (
    let at = joined.text.indexOf(form);
    at !== -1;
    at = joined.text.indexOf(form, at + 1)
  ) {
    if (!joined.wordStarts.has(at)) continue;
    const end = at + form.length;
    if (
      joined.label ||
      end === joined.text.length ||
      joined.wordStarts.has(end)
    ) {
      return true;
    }
  }
  return false;
}

// A query word without its English plural ending, so "languages" also
// matches the "Language" chip: "ies" becomes "y" ("germanies" -> "germany"),
// "ches", "shes", "xes" and "zes" lose "es", and any other final "s" is
// dropped unless the word ends in "ss" ("access" stays). Words of three
// letters or fewer ("ais", "ms") are kept as typed. Returns the word as typed
// when it has no plural ending.
function singularForm(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (/(?:ch|sh|x|z)es$/.test(word)) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

// The verb spellings of a query word: the word itself and, for a word of 5+
// letters ending in -ing or -ed, its base verb, so a visitor who types
// "learning", "tested" or "developing" finds what "learn", "test" and
// "develop" find. "-ied" gives back the "y" ("studied" -> "study"; "studying"
// keeps it anyway), and a doubled final b/d/g/m/n/p/r/t is also tried single
// ("planning" -> "plan", "running" -> "run"; "passing" stays "pass"). A verb
// that drops its "e" ("coding", "practiced") leaves a stem that is still a prefix of the base verb
// ("cod", "practic"). The stem must keep 3+ letters with a vowel, and
// "-eed" words keep their ending, so "thing", "string", "using" and
// "speed" are matched only as typed. Every form is a fallback: a product
// that matches the word as typed still matches.
function verbForms(word: string): string[] {
  if (word.length < 5) return [word];
  let stem = "";
  if (word.endsWith("ing")) stem = word.slice(0, -3);
  else if (word.endsWith("ied")) stem = `${word.slice(0, -3)}y`;
  else if (word.endsWith("ed") && !word.endsWith("eed")) stem = word.slice(0, -2);
  if (stem.length < 3 || !/[aeiouy]/.test(stem)) return [word];
  const forms = [word, stem];
  const last = stem[stem.length - 1];
  if (/[bdgmnprt]/.test(last) && stem[stem.length - 2] === last && stem.length > 3) {
    forms.push(stem.slice(0, -1));
  }
  return forms;
}

// Stems whose British spelling ends in -our and American in -or ("colour",
// "behaviour", "favourite"). A list, not a rule: "four", "tour" and "hour"
// must not lose their "u".
const OUR_STEMS =
  "col|flav|fav|behavi|hon|lab|neighb|hum|harb|rum|vap|sav|arm|endeav|od|vig|rig|parl|splend|val|clam|tum";
const OUR_OR = new RegExp(`(${OUR_STEMS})o(u?)r`, "u");

// Stems whose British spelling ends in -re and American in -er ("centre",
// "theatre", "metre"). Also a list: "enter" and "water" stay as typed.
const TRE_TER = /(cent|theat|met|lit|fib|calib|somb|spect|meag|lust|sab)(re|er)(s|d)?$/u;

// The query word in the other English spelling, or null when it has none:
// -ise/-ize and -yse/-yze with their endings ("specialised" <->
// "specialized", "organisation" <-> "organization", "analyse" <->
// "analyze"), -ogue/-og ("catalogue" <-> "catalog", "dialogues" <->
// "dialogs"), the -ce noun and -se verb that British English splits
// ("practise" <-> "practice", "licence" <-> "license", "defence" <->
// "defense"), -our/-or (OUR_STEMS) and -re/-er (TRE_TER). An -ise word needs
// 3+ letters before the ending, so "rise" and "size" keep their spelling.
function otherSpelling(word: string): string | null {
  // Tried before -ise/-ize, so "practise" becomes "practice", not "practize".
  const ceSe = /(practi|licen|defen|offen|preten)([cs])/u.exec(word);
  if (ceSe) {
    return word.replace(ceSe[0], `${ceSe[1]}${ceSe[2] === "c" ? "s" : "c"}`);
  }
  const ize = /^(\p{L}{3,})i([sz])(e|es|ed|er|ers|ing|ation|ations|able)$/u.exec(word);
  if (ize) return `${ize[1]}i${ize[2] === "s" ? "z" : "s"}${ize[3]}`;
  const yze = /^(\p{L}{2,})y([sz])(e|es|ed|er|ers|ing)$/u.exec(word);
  if (yze) return `${yze[1]}y${yze[2] === "s" ? "z" : "s"}${yze[3]}`;
  const ogue = /^(\p{L}*(?:al|ol|ag)og)(u?)(e|es|s|ed|ing)?$/u.exec(word);
  if (ogue) {
    const [, stem, u, ending = ""] = ogue;
    const toUs: Record<string, string> = { e: "", es: "s", ed: "ed", ing: "ing" };
    const toUk: Record<string, string> = { "": "ue", s: "ues", ed: "ued", ing: "uing" };
    const swapped = u ? toUs[ending] : toUk[ending];
    return swapped === undefined ? null : `${stem}${swapped}`;
  }
  const our = OUR_OR.exec(word);
  if (our) return word.replace(our[0], `${our[1]}o${our[2] ? "" : "u"}r`);
  const tre = TRE_TER.exec(word);
  if (tre) {
    return `${word.slice(0, tre.index)}${tre[1]}${tre[2] === "re" ? "er" : "re"}${tre[3] ?? ""}`;
  }
  return null;
}

// The -ing and -ed forms of a base verb of 4+ letters that drops its final
// "e" before them ("code" -> "coding", "coded"; "price" -> "pricing";
// "share" -> "sharing"). Typed as a prefix, "code" never reaches "coding",
// so without these a visitor who types the verb finds nothing while the copy
// says "coding agents". A word ending in "ee" ("free") or a vowel before the
// "e" ("blue") keeps it, so it gets none.
function droppedEForms(word: string): string[] {
  if (word.length < 4 || !/^\p{L}*[^aeiou\P{L}]e$/u.test(word)) return [];
  const stem = word.slice(0, -1);
  return [`${stem}ing`, `${stem}ed`];
}

// Everyday other names for a word the catalogue writes its own way, so a
// visitor who types "xmas card" or "dotnet" finds what "christmas card" or
// ".net" finds. Each name is a single query word in the singular (its plural
// counts too) and maps to the catalogue's word as a query word: "on-premises"
// is split at its hyphen, so "premise" stands for the "prem" of "on-prem".
// "naturalisation" and "naturalization" stand for the "citizenship" of the
// citizenship test, and "invite" for the "invitation" of the invitation cards;
// only the whole word counts, so "nature" and "natural" still find nothing. A
// catalogue word must not be a name here as well. A Map, not an object, so a
// typed "constructor" finds no entry.
const OTHER_NAMES = new Map([
  ["dotnet", "net"],
  ["xmas", "christmas"],
  ["bday", "birthday"],
  ["smartphone", "phone"],
  ["cellphone", "phone"],
  ["premise", "prem"],
  ["physician", "doctor"],
  ["medicine", "medical"],
  ["marriage", "wedding"],
  ["programmer", "developer"],
  ["naturalisation", "citizenship"],
  ["naturalization", "citizenship"],
  ["invite", "invitation"],
  ["guid", "uuid"],
]);

// Every spelling a query word may match: as typed, without its plural ending,
// the -ing and -ed forms of a verb that drops its "e" ("code" also matches
// "coding"; see droppedEForms), and the base verb of either ("trainings" ->
// "training" -> "train"), then
// the same in the other English spelling ("specialized" also matches
// "specialised", "catalogue" also "catalog"; see otherSpelling), then every
// spelling of the catalogue's word for it ("xmas" also matches "christmas";
// see OTHER_NAMES).
// Matching and ranking both use these, so a plural lists exactly the products
// its singular lists, in the same order, "learning" finds what "learn"
// finds, and a US or UK spelling finds what the copy's own spelling finds.
function wordForms(word: string): string[] {
  const singular = singularForm(word);
  const forms = verbForms(word);
  const add = (more: string[]) => {
    for (const form of more) if (!forms.includes(form)) forms.push(form);
  };
  if (singular !== word) add(verbForms(singular));
  for (const spelled of new Set([word, singular])) add(droppedEForms(spelled));
  for (const spelled of new Set([word, singular])) {
    const other = otherSpelling(spelled);
    if (other) add(verbForms(other));
  }
  const name = OTHER_NAMES.get(word) ?? OTHER_NAMES.get(singular);
  if (name) add(wordForms(name));
  return forms;
}

// Short acronyms a visitor types as a whole word. Matched as substrings they
// hit unrelated copy: "ai" is inside "straightforward" and "training", "sso"
// inside "associations", "ml" inside "XML". So these are matched only as a
// whole word of the copy, or that word with a plural "s" ("APIs"). Words
// written in camel case are split where a lower-case letter meets a capital,
// so "api" still finds "OpenAPI" and "os" finds "macOS". A list, not a rule
// on length: a short word typed on the way to a longer one ("dev", "azu",
// "doc") keeps matching as a substring.
const ACRONYMS = new Set([
  "ai", "ml", "ui", "ux", "vm", "os", "ci", "qa",
  "api", "sso", "sdk", "llm", "pwa", "ocr", "wsl", "xml", "seo", "sql",
  "gpu", "cpu", "iot",
]);

// The whole words of the given copy fields, folded, with camel-case words
// also split at each lower-to-upper change ("OpenAPI" gives "openapi",
// "open" and "api").
function copyWords(fields: string[]): Set<string> {
  const words = new Set<string>();
  for (const field of fields) {
    const split = `${field} ${field.replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2")}`;
    for (const word of fold(split).split(/[^\p{L}\p{N}]+/u)) {
      if (word) words.add(word);
    }
  }
  return words;
}

function holdsAcronym(words: Set<string>, acronym: string): boolean {
  return words.has(acronym) || words.has(`${acronym}s`);
}

function productCopyWords(product: SearchableProduct): Set<string> {
  return copyWords([
    product.name,
    product.title ?? "",
    product.task ?? "",
    product.description,
    ...(product.tags ?? []),
    product.longDescription ?? "",
    ...(product.highlights ?? []).flatMap((h) => [h.title, h.description]),
    product.category ?? "",
    product.status ?? "",
  ]);
}

// Common tech terms spelled out, mapped to the acronym the catalogue copy
// writes instead: a visitor who types "artificial intelligence" or
// "javascript object notation" finds the cards that say "AI" or "JSON".
// The phrase must be typed as whole, consecutive query words (a plural last
// word counts: "universally unique identifiers"); the acronym is then one
// more way for those words to match, next to matching them word by word, so
// the phrase lists what the acronym lists, ranked the same way. Acronyms of
// two letters other than "ai" (ui, ux, os, ml, vm) and others that occur
// inside common words (cli in "click", ide in "guide", sso in
// "associations") are left out, since typing their phrase would list
// products that never mention it.
// "phone" is the one entry that is not an acronym: the copy says "phone" and
// never "cell", so "cell phone" lists what "phone" lists. "cell" alone still
// finds nothing.
const SPELLED_ACRONYMS: Record<string, string> = {
  ai: "artificial intelligence",
  api: "application programming interface",
  gdpr: "general data protection regulation",
  hipaa: "health insurance portability and accountability act",
  json: "javascript object notation",
  llm: "large language model",
  ocr: "optical character recognition",
  onnx: "open neural network exchange",
  pci: "payment card industry",
  phone: "cell phone",
  pwa: "progressive web app",
  sdk: "software development kit",
  uuid: "universally unique identifier",
  wsl: "windows subsystem for linux",
  xml: "extensible markup language",
};

// Everyday other names of two words, as [catalogue word, name]: the phrase
// counterpart of OTHER_NAMES, matched like a spelled acronym. A visitor who
// types "mobile phone" finds what "phone" finds, while "mobile" alone still
// lists nothing, since the copy never uses it.
const OTHER_NAME_PHRASES: [string, string][] = [["phone", "mobile phone"]];

// Both tables as [acronym or catalogue word, phrase words], longest phrase
// first, so the longest phrase typed wins where two would start at the same
// word.
const SPELLED_PHRASES: [string, string[]][] = [
  ...Object.entries(SPELLED_ACRONYMS),
  ...OTHER_NAME_PHRASES,
]
  .map(([word, phrase]): [string, string[]] => [word, phrase.split(" ")])
  .sort((a, b) => b[1].length - a[1].length);

// One unit of the AND match: a single query word, or the words of a phrase
// together with the acronym (SPELLED_ACRONYMS) or catalogue word
// (OTHER_NAME_PHRASES) it stands for.
type QueryTerm = { words: string[]; acronym?: string };

function queryTerms(words: string[]): QueryTerm[] {
  const terms: QueryTerm[] = [];
  for (let i = 0; i < words.length; ) {
    const spelled = SPELLED_PHRASES.find(([, phrase]) =>
      phrase.every((part, k) => {
        const word = words[i + k];
        return word !== undefined && (word === part || singularForm(word) === part);
      })
    );
    if (spelled) {
      const [acronym, phrase] = spelled;
      terms.push({ words: words.slice(i, i + phrase.length), acronym });
      i += phrase.length;
    } else {
      terms.push({ words: [words[i]] });
      i += 1;
    }
  }
  return terms;
}

// Whether a term matches, given whether one word (or acronym) matches.
function termMatches(term: QueryTerm, hit: (word: string) => boolean): boolean {
  return (
    term.words.every(hit) || (term.acronym !== undefined && hit(term.acronym))
  );
}

// How many query words a term counts for in ranking: a phrase whose acronym
// hits counts as all of its words, so it ranks like the acronym typed.
function termHits(term: QueryTerm, hit: (word: string) => boolean): number {
  if (term.acronym !== undefined && hit(term.acronym)) return term.words.length;
  return term.words.filter(hit).length;
}

export function matchesProductQuery(
  product: SearchableProduct,
  query: string
): boolean {
  const words = queryWords(query);
  if (words.length === 0) return true;
  const host = webAddressHost(query);
  if (host && productHosts(product).includes(host)) return true;
  if (words.length === 1 && productSiteNames(product).includes(words[0])) {
    return true;
  }
  const fields = wordStartFields(product);
  let joined: JoinedField[] | null = null;
  let whole: Set<string> | null = null;
  let german: string[] | null = null;
  let noteWords: Set<string> | null = null;
  let audienceWords: Set<string> | null = null;
  const inField = (field: string, form: string) =>
    form.length < MIN_WORD_START_LENGTH
      ? field.includes(form)
      : matchesAtWordStart(field, form);
  const hit = (word: string) =>
    ACRONYMS.has(word)
      ? holdsAcronym((whole ??= productCopyWords(product)), word)
      : wordForms(word).some(
          (form) =>
            fields.some((field) => inField(field, form)) ||
            (german ??= germanWords(product)).some((w) => w.includes(form)) ||
            (joined ??= joinedFields(product)).some((field) =>
              matchesJoined(field, form)
            ) ||
            (noteWords ??= copyWords([product.roadmapNote ?? ""])).has(form) ||
            (audienceWords ??= copyWords(product.audiences ?? [])).has(form)
        );
  return queryTerms(words).every((term) => termMatches(term, hit));
}

// Words a visitor uses to ask for something rather than to name it ("show me
// azure", "help with compliance", "education please"). They are dropped only
// when the full query finds nothing, so a query whose request word is also in
// the copy ("interface for ...", "language of ...") keeps its meaning. No
// single letters: "i want ai" must keep "ai". A word not on this list is never
// dropped, so "find azure zzqxnosuch" still finds nothing.
const REQUEST_WORDS = new Set([
  "show",
  "me",
  "need",
  "looking",
  "look",
  "for",
  "find",
  "please",
  "something",
  "help",
  "with",
  "what",
  "is",
  "want",
  "any",
  "here",
  "an",
  "the",
  "to",
  "of",
  "my",
  "do",
  "does",
  "you",
  "have",
  "can",
  "could",
  "anything",
  "hi",
  "hello",
  "hey",
]);

// Words for the kind of thing every product here is ("german app", "software
// for developers", "greeting cards website"). They say nothing about which
// product is meant, so they are dropped last: only when the query finds
// nothing with them, also after its request words are gone. Where the copy
// uses the word ("developer tools", "azure tools") it still narrows.
const KIND_WORDS = new Set([
  "app",
  "apps",
  "tool",
  "tools",
  "software",
  "website",
  "program",
  "product",
  "products",
]);

// The query's words without the request words that open or close it ("find
// azure", "i want azure", "show me german", "azure please"): a leading run of
// REQUEST_WORDS (an opening "i" counts when a request word follows it, as in
// "i want", "i need") and a trailing run. Words in the middle are kept, so
// "interface for azure" keeps "for". Empty when every word is a request word.
function trimRequestEdges(words: string[]): string[] {
  let start = 0;
  while (
    start < words.length &&
    (REQUEST_WORDS.has(words[start]) ||
      (words[start] === "i" && REQUEST_WORDS.has(words[start + 1] ?? "")))
  ) {
    start += 1;
  }
  let end = words.length;
  while (end > start && REQUEST_WORDS.has(words[end - 1])) end -= 1;
  return words.slice(start, end);
}

/**
 * The products a query lists in the grid, ranked. Every query word must match
 * (AND). Request words that open or close the query are trimmed first
 * (trimRequestEdges), so "find azure" and "show me german" list what "azure"
 * and "german" list even where "find" or "show" is in some product's copy;
 * when the trimmed query finds nothing the whole query is searched. When that
 * finds nothing too, the query is searched again with its request
 * words (REQUEST_WORDS) removed, so "show me azure" lists what "azure" lists;
 * a query of request words only keeps its own (strict) result. Last, the words
 * for what every product is (KIND_WORDS) go too, so "german app" and "software
 * for developers" list what "german" and "developers" list. A query whose
 * sides are joined by "or", "vs" or "versus" ("hive or amistio") lists every
 * side's products first, when every side finds some (see filterEitherSide).
 */
export function filterProductsByQuery<T extends SearchableProduct>(
  products: T[],
  query: string
): T[] {
  const either = filterEitherSide(products, query);
  if (either) return either;
  const words = queryWords(query);
  const core = trimRequestEdges(words);
  if (core.length > 0 && core.length < words.length) {
    const found = filterProductsStrictly(products, core.join(" "));
    if (found.length > 0) return found;
  }
  const matches = filterProductsStrictly(products, query);
  if (matches.length > 0) return matches;
  const kept = words.filter((word) => !REQUEST_WORDS.has(word));
  if (kept.length > 0 && kept.length < words.length) {
    const found = filterProductsStrictly(products, kept.join(" "));
    if (found.length > 0) return found;
  }
  const topic = kept.filter((word) => !KIND_WORDS.has(word));
  if (topic.length === 0 || topic.length === kept.length) return matches;
  return filterProductsStrictly(products, topic.join(" "));
}

// Whole query words that join two alternatives the visitor wants to see side
// by side ("hive or amistio", "education vs azure", "hive versus eszett").
const EITHER_WORDS = new Set(["or", "vs", "versus"]);

// A query of two or more sides joined by EITHER_WORDS, each side searched on
// its own (filterProductsByQuery): when every side finds at least one
// product, the union of the sides - the first side's ranked list, then the
// products later sides add, without duplicates. Null when the query has no
// such word with words on both sides, or a side finds nothing ("azure or
// zzqxnosuch"), so the caller keeps the strict (AND) search.
function filterEitherSide<T extends SearchableProduct>(
  products: T[],
  query: string
): T[] | null {
  const words = queryWords(query);
  if (!words.some((word) => EITHER_WORDS.has(word))) return null;
  const sides: string[][] = [[]];
  for (const word of words) {
    if (EITHER_WORDS.has(word)) sides.push([]);
    else sides[sides.length - 1].push(word);
  }
  if (sides.some((side) => side.length === 0)) return null;
  const union: T[] = [];
  for (const side of sides) {
    const found = filterProductsByQuery(products, side.join(" "));
    if (found.length === 0) return null;
    for (const product of found) {
      if (!union.includes(product)) union.push(product);
    }
  }
  return union;
}

function filterProductsStrictly<T extends SearchableProduct>(
  products: T[],
  query: string
): T[] {
  const words = queryWords(query);
  // A web address lists exactly the products at that host; an address no
  // product has is searched as text, as before.
  const host = webAddressHost(query);
  if (host && words.length > 0) {
    const atHost = products.filter((product) =>
      productHosts(product).includes(host)
    );
    if (atHost.length > 0) return atHost;
  }
  // A lone word that is a product's site name lists that product first, then
  // what the word finds in the copy.
  const siteNamed =
    words.length === 1
      ? products.filter((product) =>
          productSiteNames(product).includes(words[0])
        )
      : [];
  const matches = products.filter(
    (product) =>
      !siteNamed.includes(product) && matchesProductQuery(product, query)
  );
  if (words.length === 0) return matches;
  if (siteNamed.length > 0) {
    return [...siteNamed, ...rankMatches(matches, words)];
  }
  return rankMatches(matches, words);
}

// Text matches ranked by name hits, then whole-word label hits, then tags and
// categories that start with the typed letters, then catalogue order.
function rankMatches<T extends SearchableProduct>(
  matches: T[],
  words: string[]
): T[] {
  const terms = queryTerms(words);
  const countHits = (hit: (word: string) => boolean) =>
    terms.reduce((sum, term) => sum + termHits(term, hit), 0);
  // The name is also tested with every non-alphanumeric removed (the same
  // fold the joined-name match uses), so "edmxtools" is a name hit for
  // "EDMX Tools" and puts it above products that only mention the words.
  const nameHits = (product: SearchableProduct) => {
    const name = fold(product.name);
    const joined = joinedField(name, true);
    const german = germanWords({ name: product.name, description: "" });
    return countHits((word) =>
      wordForms(word).some(
        (form) =>
          (form.length < MIN_WORD_START_LENGTH
            ? name.includes(form)
            : matchesAtWordStart(name, form) ||
              german.some((w) => w.includes(form))) ||
          matchesJoined(joined, form)
      )
    );
  };
  // A tag "matches" a query word when the word is the whole tag or one whole
  // word of it ("ai" hits "AI" and "Sovereign AI", not "Training"), so short
  // words do not rank every chip that merely contains them. The category tab
  // and the status badge are labels on the card too and count the same way,
  // so "live" ranks Live products above one whose copy says it "lives" on a
  // phone, and "education" ranks the Education tab's products first.
  const tagHits = (product: SearchableProduct) => {
    const labels = [
      ...(product.tags ?? []),
      product.category ?? "",
      product.status ?? "",
    ];
    const tagWords = new Set(
      labels.flatMap((tag) => {
        const folded = fold(tag).trim();
        return [folded, ...folded.split(/\s+/)];
      }).filter(Boolean)
    );
    return countHits((word) =>
      wordForms(word).some((form) => tagWords.has(form))
    );
  };
  // While a label is still being typed ("lang", "germ", "card") no whole word
  // of it matches yet: the products that carry a label starting with those
  // letters come before the ones that only mention the word in their copy. The
  // status badge is left out: "deve" is on its way to "Developer Tools", not
  // to the "In development" badge.
  const labelStartHits = (product: SearchableProduct) => {
    const labels = [...(product.tags ?? []), product.category ?? ""].map(fold);
    return countHits((word) =>
      wordForms(word).some(
        (form) =>
          form.length >= MIN_WORD_START_LENGTH &&
          labels.some((label) => matchesAtWordStart(label, form))
      )
    );
  };
  return matches
    .map((product, index) => ({
      product,
      index,
      hits: nameHits(product),
      tags: tagHits(product),
      starts: labelStartHits(product),
    }))
    .sort(
      (a, b) =>
        b.hits - a.hits ||
        b.tags - a.tags ||
        b.starts - a.starts ||
        a.index - b.index
    )
    .map(({ product }) => product);
}

export type ProductQuerySuggestion<T> = {
  /**
   * The visitor's query with one word dropped, as they spelled it, or with
   * each misspelled word replaced by the catalogue word one edit away.
   */
  query: string;
  /**
   * The word that was dropped, or the misspelled word(s) that were replaced
   * (space-separated, as typed).
   */
  dropped: string;
  /** filterProductsByQuery(products, query): never empty. */
  products: T[];
};

/**
 * "Did you mean" fallback for a query that matches nothing. A visitor who adds
 * one stray or misspelled word to a good query ("drawio zzz", "azure
 * complianse") gets "No products match" from the strict AND match above. This
 * retries the query with each whitespace-separated word dropped in turn and
 * returns the narrowest retry that still matches something (ties drop the
 * later word, since a typo is usually the last thing typed). It returns null
 * when the query already matches or no single drop helps.
 *
 * A single word of 5+ letters that matches nothing ("complance",
 * "secruity") is treated as a typo instead: it is compared with every word in
 * the catalogue copy, and a word within one edit (one letter
 * missing, extra or changed, or two neighbouring letters swapped) is
 * suggested, with `dropped` holding the misspelled word. Among several such
 * words the one that lists the most products wins (ties keep the first word
 * found in catalogue order). A 4-letter word is corrected only to a
 * catalogue word of the same letters with two neighbours swapped ("hvie" ->
 * "hive", "emdx" -> "edmx"); shorter words are not corrected, and nothing is
 * suggested when no catalogue word is one edit away.
 *
 * In a multi-word query the same correction is tried first on every word of
 * 5+ letters that matches nothing on its own ("azure complianse" suggests
 * "azure compliance", "secruity complance" suggests "security compliance"),
 * keeping the other words as typed. When the corrected query still matches
 * nothing because of a junk word as well ("azure complianse zzqx"), the
 * corrections are kept and one uncorrected word is dropped ("azure
 * compliance"; `dropped` lists the misspelled words, then the dropped one).
 * Only when no correction helps does it fall back to dropping a word.
 *
 * filterProductsByQuery itself stays strict ("Azure zzqxnosuch" finds
 * nothing): the grid shows these products under an explicit hint instead.
 */
export function suggestProductQuery<T extends SearchableProduct>(
  products: T[],
  query: string
): ProductQuerySuggestion<T> | null {
  const terms = query.trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return null;
  if (filterProductsByQuery(products, query).length > 0) return null;
  if (terms.length === 1) return suggestSpelling(products, terms[0], []);
  // Correct misspelled words before dropping any: "azure complianse" should
  // become "azure compliance", not "azure". A word is corrected only when it
  // matches nothing on its own, and only to a catalogue word that still
  // matches together with the words already known to be good.
  const corrected = [...terms];
  const replaced: string[] = [];
  const matchesAlone = (word: string) =>
    filterProductsByQuery(products, word).length > 0;
  terms.forEach((term, index) => {
    if (matchesAlone(term)) return;
    const context = corrected.filter(
      (word, i) => i !== index && matchesAlone(word)
    );
    const fix = suggestSpelling(products, term, context);
    if (!fix) return;
    corrected[index] = fix.query;
    replaced.push(term);
  });
  if (replaced.length > 0) {
    const retry = corrected.join(" ");
    const matches = filterProductsByQuery(products, retry);
    if (matches.length > 0) {
      return { query: retry, dropped: replaced.join(" "), products: matches };
    }
    // A typo and a junk word together ("azure complianse zzqx"): keep the
    // corrections and drop one word that was not corrected, so the hint reads
    // "azure compliance" instead of nothing.
    const fixedThenDropped = narrowestDrop(
      products,
      corrected,
      (index) => corrected[index] !== terms[index]
    );
    if (fixedThenDropped) {
      return {
        ...fixedThenDropped,
        dropped: [...replaced, fixedThenDropped.dropped].join(" "),
      };
    }
  }
  return narrowestDrop(products, terms, () => false);
}

// The query with one word of `terms` dropped (skipping indexes `keep` says to
// keep) that matches the fewest products, ties dropping the later word; null
// when no single drop matches anything.
function narrowestDrop<T extends SearchableProduct>(
  products: T[],
  terms: string[],
  keep: (index: number) => boolean
): ProductQuerySuggestion<T> | null {
  let best: ProductQuerySuggestion<T> | null = null;
  terms.forEach((dropped, index) => {
    if (keep(index)) return;
    const retry = terms.filter((_, i) => i !== index).join(" ");
    const matches = filterProductsByQuery(products, retry);
    if (matches.length === 0) return;
    if (!best || matches.length <= best.products.length) {
      best = { query: retry, dropped, products: matches };
    }
  });
  return best;
}

// Shortest misspelled word suggestProductQuery tries to correct with any one
// edit. A word of MIN_SWAP_LENGTH letters ("hvie", "emdx") is corrected only
// when two neighbouring letters are swapped, since one changed, missing or
// extra letter in a word that short usually spells another word.
const MIN_TYPO_LENGTH = 5;
const MIN_SWAP_LENGTH = 4;

// True when b is a with exactly two neighbouring letters swapped.
function isNeighbourSwap(a: string, b: string): boolean {
  if (a === b || a.length !== b.length) return false;
  let i = 0;
  while (a[i] === b[i]) i++;
  return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
}

// True when a and b differ by exactly one insertion, deletion, substitution
// or swap of two neighbouring letters (Damerau-Levenshtein distance 1).
function isOneEditApart(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) {
    if (a.slice(i + 1) === b.slice(i + 1)) return true;
    return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  }
  const [shorter, longer] = a.length < b.length ? [a, b] : [b, a];
  return shorter.slice(i) === longer.slice(i + 1);
}

// Two slips in one word ("archtecure", "devloepr") are corrected only when
// no catalogue word is one edit away, the typed word has MIN_TWO_SLIP_LENGTH
// letters or more, and the catalogue word is written in the copy (not a
// generated plural, -ing or base form), has MIN_TWO_SLIP_TARGET_LENGTH
// letters or more and starts with the same letter. Shorter words two edits
// apart are usually different words ("painting", "printing").
const MIN_TWO_SLIP_LENGTH = 7;
const MIN_TWO_SLIP_TARGET_LENGTH = 8;
// A typed word of 6 letters ("trinng", "laguge", "seurty") may still be
// corrected when it is the catalogue word with just two letters left out
// ("training", "language", "security"), with the same rules for the
// catalogue word as above. Two dropped letters keep every typed letter in
// order, so this is far less likely to hit another word than two changes.
const MIN_TWO_DROP_LENGTH = 6;

// True when b is a with exactly two letters inserted, i.e. a is b with two
// letters dropped and the rest kept in order.
function isTwoDropsOf(a: string, b: string): boolean {
  if (b.length !== a.length + 2) return false;
  let i = 0;
  for (const letter of b) if (i < a.length && a[i] === letter) i++;
  return i === a.length;
}

// True when a and b are exactly two edits apart, counting an insertion,
// deletion, substitution or swap of two neighbouring letters as one edit
// (optimal string alignment distance 2).
function isTwoEditsApart(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 2) return false;
  let previous: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d = Math.min(d, previous[j - 2] + 1);
      }
      next.push(d);
      rowMin = Math.min(rowMin, d);
    }
    if (rowMin > 2) return false;
    previous = row;
    row = next;
  }
  return row[b.length] === 2;
}

// Shortest catalogue word whose plural and -ing forms suggestSpelling adds.
const MIN_INFLECTED_LENGTH = 4;

// The plural and -ing spellings of a catalogue word of 4+ letters, so a typo
// of an inflected word ("devces", "develping", "integrtions") is one edit
// from a vocabulary word and gets a hint. Plurals: consonant + "y" becomes
// "ies", a word ending in s/x/z/ch/sh adds "es", any other adds "s". The
// -ing form drops a final single "e" ("source" -> "sourcing"), and a noun
// in -er or -ment also gives its verb's -ing form ("developer" and
// "development" -> "developing", "manager" -> "managing"). Doubled
// consonants ("planning") are not generated. Every form still has to list a
// product through filterProductsByQuery before it is suggested.
function inflectedForms(word: string): string[] {
  if (word.length < MIN_INFLECTED_LENGTH || !/^\p{L}+$/u.test(word)) return [];
  const plural = /[^aeiou]y$/.test(word)
    ? `${word.slice(0, -1)}ies`
    : /(?:s|x|z|ch|sh)$/.test(word)
      ? `${word}es`
      : `${word}s`;
  const ing = /[^e]e$/.test(word) ? `${word.slice(0, -1)}ing` : `${word}ing`;
  const forms = [plural, ing];
  // The catalogue often has only the noun ("developer", "development",
  // "deployment") of the verb a visitor types, so its -ing form is added too.
  const noun = /^(\p{L}{4,})(?:er|ment)$/u.exec(word);
  if (noun) forms.push(`${noun[1]}ing`);
  return forms;
}

// The plural and -ing spellings of the words a catalogue word is built on,
// so a typo of "documents", "citizens", "exporting" or "explaining" gets a
// hint when the copy has only "documentation", "citizenship", "exported" or
// "explains": a plural gives its singular ("explains" -> "explain"), an -ed or
// -ing word its base verb, used for the -ing form only ("exported" ->
// "exporting"), and a noun in -ship or in -ation after nt/rm/lt/pt/st its
// base ("citizenship" -> "citizen", "documentation" -> "document"). Other
// -ation nouns ("integration", "translation") leave no word and are skipped.
function baseInflectedForms(word: string): string[] {
  const forms: string[] = [];
  const singular = singularForm(word);
  if (singular !== word) forms.push(...inflectedForms(singular));
  if (/(?:ed|ing)$/.test(word)) {
    for (const stem of verbForms(word).slice(1)) {
      if (stem.length >= MIN_INFLECTED_LENGTH) {
        forms.push(/[^e]e$/.test(stem) ? `${stem.slice(0, -1)}ing` : `${stem}ing`);
      }
    }
  }
  const noun = /^(\p{L}{4,}?)(?:ship|(?<=nt|rm|lt|pt|st)ation)$/u.exec(word);
  if (noun) forms.push(...inflectedForms(noun[1]));
  return forms;
}

// The plain words a catalogue word is built on, so a typo of the base form
// gets a hint when the copy writes only another form: "diagrams" gives
// "diagram", "exporting" gives "export" (verbForms), "citizenship" and
// "documentation" give "citizen" and "document" (as in baseInflectedForms),
// "development" gives "develop", and an -er noun gives its verb with and
// without the final "e" ("developer" -> "develop", "examiner" ->
// "examine"), and an -ing or -ed word that dropped its "e" gives the verb
// with it back ("coding" -> "code", "pricing" -> "price"). A derived noun also gives the verb or adjective a visitor
// types for it (its word family): "-ation" gives "-ate" and "-e"
// ("automation" -> "automate", "preparation" -> "prepare"), "-ification"
// gives "-ify" ("certification" -> "certify"), "-urity" gives "-ure"
// ("security" -> "secure"), "-bility" gives "-ble" ("usability" ->
// "usable"), "-iance" gives "-y" ("compliance" -> "comply") and
// "-etition" gives "-eat" and "-ete" ("repetition" -> "repeat",
// "competition" -> "compete"); the part before the ending keeps 3+ letters
// (4+ before "-ation", so "station" gives no "state"). Forms under 4 letters
// are left out. A typo form has to list a product through
// filterProductsByQuery before it is suggested, and a tie keeps the
// catalogue's own word, which comes first; a visitor who types a family form
// exactly is offered the copy word it came from (see suggestSpelling).
function baseForms(word: string): string[] {
  if (!/^\p{L}+$/u.test(word)) return [];
  const forms = [singularForm(word), ...verbForms(word).slice(1)];
  // A verb that dropped its "e" before -ing or -ed leaves a stem that is no
  // word ("coding" -> "cod", "pricing" -> "pric"), so the "e" is given back
  // when the stem ends in one vowel other than "e" and one consonant
  // ("code", "price", "advertise", "schedule"; "opening" and "testing" get
  // none). A visitor who types that base verb is then offered the catalogue
  // word, not the bare stem.
  const dropped = /^(\p{L}*[^aeiouy])([aiou])([bcdgklmnprstvz])(?:ing|ed)$/u.exec(
    word
  );
  if (dropped && verbForms(word).length > 1) {
    forms.push(`${dropped[1]}${dropped[2]}${dropped[3]}e`);
  }
  const noun = /^(\p{L}{4,}?)(?:ship|(?<=nt|rm|lt|pt|st)ation)$/u.exec(word);
  if (noun) forms.push(noun[1]);
  const family = /^(\p{L}{3,}?)(ification|urity|bility|iance|etition)$/u.exec(
    word
  );
  const ation = /^(\p{L}{4,}?)ation$/u.exec(word);
  if (family) {
    const [, stem, ending] = family;
    if (ending === "ification") forms.push(`${stem}ify`);
    else if (ending === "urity") forms.push(`${stem}ure`);
    else if (ending === "bility") forms.push(`${stem}ble`);
    else if (ending === "iance") forms.push(`${stem}y`);
    else forms.push(`${stem}eat`, `${stem}ete`);
  } else if (ation) {
    forms.push(`${ation[1]}ate`, `${ation[1]}e`);
  }
  const agent = /^(\p{L}{4,})(?:er|ment)$/u.exec(word);
  if (agent) {
    forms.push(agent[1]);
    if (word.endsWith("er")) forms.push(word.slice(0, -1));
  }
  return forms.filter(
    (form) => form !== word && form.length >= MIN_INFLECTED_LENGTH
  );
}

// The catalogue word (or its plural or -ing form) one edit away from `term`
// (for a 4-letter term: the same letters with two neighbours swapped) that, searched together with the `context` words, lists the most products
// (null when none does). Words as written come first, so a tie keeps the
// catalogue's own spelling. When no word one edit away lists a product, a
// term of 7+ letters may match a copy word two edits away (see
// MIN_TWO_SLIP_LENGTH), and a term of 6 letters a copy word it is with two
// letters dropped (see MIN_TWO_DROP_LENGTH).
function suggestSpelling<T extends SearchableProduct>(
  products: T[],
  term: string,
  context: string[]
): ProductQuerySuggestion<T> | null {
  const word = fold(term);
  if (word.length < MIN_SWAP_LENGTH) return null;
  const isTypoOf =
    word.length < MIN_TYPO_LENGTH ? isNeighbourSwap : isOneEditApart;
  const vocabulary = new Set(
    products.flatMap((product) =>
      [
        ...searchableText(product).flatMap((field) =>
          field.split(/[^\p{L}\p{N}]+/u)
        ),
        ...joinedFields(product).map((field) => field.text),
      ]
    )
  );
  const written = [...vocabulary];
  for (const base of written) {
    for (const form of inflectedForms(base)) vocabulary.add(form);
    for (const form of baseInflectedForms(base)) vocabulary.add(form);
    for (const form of baseForms(base)) vocabulary.add(form);
  }
  const closest = (
    candidates: Iterable<string>,
    isNear: (a: string, b: string) => boolean
  ) => {
    let best: ProductQuerySuggestion<T> | null = null;
    for (const candidate of candidates) {
      if (!isNear(word, candidate)) continue;
      const matches = filterProductsByQuery(
        products,
        [...context, candidate].join(" ")
      );
      if (matches.length === 0) continue;
      if (!best || matches.length > best.products.length) {
        best = { query: candidate, dropped: term, products: matches };
      }
    }
    return best;
  };
  // A verb or adjective the copy writes only as a derived noun ("automate",
  // "secure", "comply" for "automation", "security", "compliance") is
  // offered that noun before any typo correction.
  const family = closest(
    written.filter((candidate) => baseForms(candidate).includes(word)),
    (a, b) => a !== b
  );
  if (family) return family;
  const oneEdit = closest(vocabulary, isTypoOf);
  if (oneEdit || word.length < MIN_TWO_DROP_LENGTH) return oneEdit;
  return closest(
    written.filter(
      (candidate) =>
        candidate.length >= MIN_TWO_SLIP_TARGET_LENGTH &&
        candidate[0] === word[0]
    ),
    word.length < MIN_TWO_SLIP_LENGTH ? isTwoDropsOf : isTwoEditsApart
  );
}

/**
 * The category a `?category=` value names, whatever its letter case, so a
 * hand-typed or lowercased link (`/?category=ai`) opens the same tab as
 * `/?category=AI`. Null when the value is missing or names no category.
 */
export function categoryFromParam<T extends string>(
  param: string | null,
  categories: readonly T[]
): T | null {
  const wanted = param?.toLowerCase();
  return categories.find((category) => category.toLowerCase() === wanted) ?? null;
}

/** URL query parameter that mirrors the search box (`/?q=ai`). */
export const SEARCH_QUERY_PARAM = "q";

/**
 * Write the search query into a URL's `?q=` so a searched view can be
 * reloaded or shared. A blank query removes the param. Pure so it is testable
 * without a DOM; the grid passes `new URL(window.location.href)`.
 */
export function withSearchQueryParam(url: URL, query: string): URL {
  const next = new URL(url.href);
  const q = query.trim();
  if (q) next.searchParams.set(SEARCH_QUERY_PARAM, q);
  else next.searchParams.delete(SEARCH_QUERY_PARAM);
  return next;
}
