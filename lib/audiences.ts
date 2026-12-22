/**
 * Who the products are built for: the photo cards under the homepage hero
 * (docs/features/homepage-photo-hero.md).
 *
 * Every catalogue product belongs to exactly one audience
 * (tests/audiences.test.mjs). Product names and status are read from
 * lib/site-data.ts where the cards are shown, never repeated here.
 *
 * Plain data without imports, so the test can load it the way
 * tests/hero-copy.test.mjs loads lib/site-data.ts.
 */

export type AudienceKey =
  | "doctors"
  | "citizens"
  | "learners"
  | "developers"
  | "friends";

export interface Audience {
  /** Names the photograph: public/people/card-<key>.webp. */
  key: AudienceKey;
  /** The group of people. */
  name: string;
  /** What the products do for them, as one sentence. */
  line: string;
  /** Text alternative for the photograph. */
  picture: string;
  /** Catalogue products built for this audience, the first ones shown on the card. */
  slugs: string[];
}

/** How many product links one card shows before "+N more". */
export const AUDIENCE_PRODUCTS_SHOWN = 3;

export const audiences: Audience[] = [
  {
    key: "doctors",
    name: "Doctors",
    line: "Rehearse the medical language exam and the knowledge exam before the real one.",
    picture: "A doctor in a white coat talks with a patient across her desk.",
    slugs: ["fachsprachprufung", "kenntnistrainer"],
  },
  {
    key: "citizens",
    name: "Future citizens",
    line: "Work through the citizenship test for your federal state, free of charge.",
    picture: "A man stands outdoors and reads on the phone in his hand.",
    slugs: ["leben-in-deutschland"],
  },
  {
    key: "learners",
    name: "German learners",
    line: "Practise speaking with a tutor that runs on your phone, with or without a connection.",
    picture: "A woman wearing headphones smiles and raises one hand.",
    slugs: ["eszett"],
  },
  {
    key: "developers",
    name: "Engineering teams",
    line: "Coding agents, utilities, Azure references and AI models you host yourself.",
    picture: "A developer wearing headphones, seen from behind, works at a screen of code.",
    slugs: [
      "hive",
      "developer-tools",
      "edmx-tools",
      "light",
      "azure-drawio-assets",
      "azure-compliance-matrix",
    ],
  },
  {
    key: "friends",
    name: "Friends and family",
    line: "Send someone you love an animated card or an invitation they open on their phone.",
    picture: "A couple sits on a park bench and smiles at the phone she holds.",
    slugs: ["amistio"],
  },
];

/**
 * The products as given (same order, same fields), each with `audiences`:
 * the names of the cards above that link to it ("Friends and family" for
 * Amistio). The homepage search matches those names as whole words
 * (lib/product-search.ts), so a visitor who types a card's name, or a word of
 * it, finds the products that card shows.
 */
export function withAudienceNames<T extends { slug: string }>(
  products: T[]
): (T & { audiences: string[] })[] {
  return products.map((product) => ({
    ...product,
    audiences: audiences
      .filter((audience) => audience.slugs.includes(product.slug))
      .map((audience) => audience.name),
  }));
}
