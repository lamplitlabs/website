/** Homepage search terms. Each catalogue product belongs to one audience. */
export interface Audience {
  name: string;
  slugs: string[];
}

export const audiences: Audience[] = [
  {
    name: "Doctors",
    slugs: ["fachsprachprufung", "kenntnistrainer"],
  },
  {
    name: "Future citizens",
    slugs: ["leben-in-deutschland"],
  },
  {
    name: "German learners",
    slugs: ["eszett"],
  },
  {
    name: "Engineering teams",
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
    name: "Friends and family",
    slugs: ["amistio"],
  },
];

/** Add whole-word search terms such as "Friends and family" for Amistio. */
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
