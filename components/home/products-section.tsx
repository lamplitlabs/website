import { ProductGrid } from "@/components/product-grid";
import { withAudienceNames } from "@/lib/audiences";
import { isProductLive, products, type Product } from "@/lib/site-data";

// Lead with three different uses. Preserve catalogue order within the other
// live products and within the work in development. Don't reorder other pages.
const examples = ["leben-in-deutschland", "fachsprachprufung", "hive"];

function displayOrder(product: Product) {
  if (!isProductLive(product)) return examples.length + 1;
  const index = examples.indexOf(product.slug);
  return index < 0 ? examples.length : index;
}

const catalogue = withAudienceNames(products).sort(
  (a, b) => displayOrder(a) - displayOrder(b)
);

export function ProductsSection() {
  return (
    <section id="products" aria-labelledby="who-we-build-for" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
      <h2 className="sr-only scroll-mt-24" id="who-we-build-for">Products</h2>
      <ProductGrid products={catalogue} />
    </section>
  );
}
