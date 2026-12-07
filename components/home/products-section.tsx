import { ProductGrid } from "@/components/product-grid";
import { RevealSection } from "@/components/home/reveal-section";
import { SectionHeading } from "@/components/home/section-heading";
import { products } from "@/lib/site-data";

export function ProductsSection() {
  return (
    <section id="products" className="lab-grid border-t">
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <RevealSection className="mb-14">
          <SectionHeading
            align="center"
            label="What we build"
            title="Our products"
            lead="Tools, platforms and models we build and maintain"
          />
        </RevealSection>
        <ProductGrid products={products} />
      </div>
    </section>
  );
}
