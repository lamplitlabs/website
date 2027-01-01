import { legalKindLabel, legalKinds } from "@/components/legal/product-legal-list";
import { productLegalLinks, type Product } from "@/lib/site-data";

/**
 * The product's own terms, privacy, refund and legal notice pages, read from
 * the same `productLegal` entry as the lists on /terms and /privacy
 * (docs/features/company-legal-pages.md). A product with none shows nothing.
 */
export function ProductLegalLinks({ product }: { product: Product }) {
  const links = productLegalLinks(product.slug);
  const kinds = legalKinds.filter((kind) => links[kind]);

  if (kinds.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label={`${product.name} legal pages`}
      data-testid="product-legal-links"
      className="mt-6"
    >
      <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
        {kinds.map((kind) => (
          <li key={kind}>
            <a
              href={links[kind]}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block py-1 underline underline-offset-4 transition-colors hover:text-foreground"
            >
              {legalKindLabel[kind]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
