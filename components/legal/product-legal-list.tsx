import Link from "next/link";
import {
  isProductInDevelopment,
  productLegalLinks,
  products,
  type ProductLegalLinks,
} from "@/lib/site-data";

type LegalKind = keyof ProductLegalLinks;

export const legalKindLabel: Record<LegalKind, string> = {
  terms: "Terms",
  privacy: "Privacy policy",
  refund: "Refund policy",
  legalNotice: "Legal notice",
};

/** Every kind of legal page, in the order the site shows them. */
export const legalKinds = Object.keys(legalKindLabel) as LegalKind[];

// What the list says when a product has no page of that kind of its own.
const missingLabel: Partial<Record<LegalKind, string>> = {
  terms: "No terms of its own",
  privacy: "No privacy policy of its own",
};

/**
 * Every catalogue product once, with links to its own legal pages from
 * `productLegal` in lib/site-data.ts. /terms shows terms, privacy, refund and
 * legal notice; /privacy shows the privacy policy. Both pages render this one
 * list, so they cannot disagree (docs/features/company-legal-pages.md).
 */
export function ProductLegalList({ kinds }: { kinds: LegalKind[] }) {
  return (
    <ul className="divide-y rounded-xl border" data-testid="product-legal-list">
      {products.map((product) => {
        const links = productLegalLinks(product.slug);
        // An app still in development with no live site of its own shows no
        // address, as the footer does for Forge.
        const site = product.websiteUrl ?? (isProductInDevelopment(product) ? null : product.url);
        const host = site ? new URL(site).hostname : null;
        return (
          <li
            key={product.slug}
            data-testid="product-legal"
            data-slug={product.slug}
            className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
          >
            <div className="min-w-0">
              <Link
                href={`/products/${product.slug}`}
                className="font-semibold underline-offset-4 hover:underline"
              >
                {product.name}
              </Link>
              <p className="mono-label mt-1 break-all text-muted-foreground">
                {host ?? "In development"}
              </p>
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm sm:justify-end">
              {kinds.map((kind) => {
                const href = links[kind];
                if (href) {
                  return (
                    <li key={kind}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-4 hover:text-foreground"
                      >
                        {legalKindLabel[kind]}
                      </a>
                    </li>
                  );
                }
                const missing = missingLabel[kind];
                return missing ? (
                  <li key={kind} className="text-muted-foreground">
                    {missing}
                  </li>
                ) : null;
              })}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
