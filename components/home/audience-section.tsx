import Link from "next/link";
import { RevealSection } from "@/components/home/reveal-section";
import { SectionHeading } from "@/components/home/section-heading";
import { AUDIENCE_PRODUCTS_SHOWN, audiences } from "@/lib/audiences";
import { getProductBySlug, isProductLive } from "@/lib/site-data";
import styles from "./audience-section.module.css";

// An audience shows only products the catalogue still holds
// (tests/audiences.test.mjs fails the build before one goes missing).
const cards = audiences.map((audience) => ({
  ...audience,
  products: audience.slugs.flatMap((slug) => {
    const product = getProductBySlug(slug);
    return product ? [product] : [];
  }),
}));

/**
 * "Who we build for": the people behind the catalogue, one photo card per
 * audience with the products built for it
 * (docs/features/homepage-photo-hero.md).
 */
export function AudienceSection() {
  return (
    <section id="who-we-build-for">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <RevealSection>
          <SectionHeading
            label="Who we build for"
            title="Built for someone specific"
            lead="Each product starts with a person who has something to get done. These are the people we build for."
          />
        </RevealSection>

        <RevealSection className="mt-12">
          <ul className={styles.grid}>
            {cards.map((audience) => {
              const shown = audience.products.slice(0, AUDIENCE_PRODUCTS_SHOWN);
              const more = audience.products.length - shown.length;
              return (
                <li key={audience.key} className={styles.card}>
                  {/* The static export serves images as they are
                      (next.config.js), so a plain img with its size is enough. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/people/card-${audience.key}.webp`}
                    alt={audience.picture}
                    width={800}
                    height={1000}
                    loading="lazy"
                    decoding="async"
                    className={styles.photo}
                  />
                  <div className={styles.body}>
                    <h3 className={styles.name}>{audience.name}</h3>
                    <p className={styles.line}>{audience.line}</p>
                    <ul className={styles.products} aria-label={`Products for ${audience.name.toLowerCase()}`}>
                      {shown.map((product) => {
                        const live = isProductLive(product);
                        return (
                          <li key={product.slug}>
                            <Link href={`/products/${product.slug}`} className={styles.product}>
                              <span
                                aria-hidden="true"
                                className={`${styles.dot} ${live ? "" : styles.inDevelopment}`}
                              />
                              {product.name}
                              {live ? null : (
                                <span className={styles.status}>in development</span>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                      {more > 0 ? (
                        <li>
                          <a href="#products" className={styles.product}>
                            +{more} more
                            <span className="sr-only"> for {audience.name.toLowerCase()}</span>
                          </a>
                        </li>
                      ) : null}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-5 text-sm text-muted-foreground">
            The people in the photographs on this page are models, not customers.
          </p>
        </RevealSection>
      </div>
    </section>
  );
}
