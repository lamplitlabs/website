"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Blocks, Search } from "lucide-react";
import { productIcons } from "./product-tasks";
import { OutboundLink } from "@/components/outbound-link";
import { cn } from "@/lib/utils";
import {
  productCategories,
  isProductInDevelopment,
  isProductLive,
  type Product,
  type ProductCategory,
} from "@/lib/site-data";
import {
  filterProductsByQuery,
  suggestProductQuery,
  SEARCH_QUERY_PARAM,
  withSearchQueryParam,
} from "@/lib/product-search";
import styles from "./product-grid.module.css";

const CATEGORY_QUERY_PARAM = "category";
// The grid lives inside <section id="products"> (components/home/products-section.tsx).
const PRODUCTS_SECTION_ID = "products";

function ProductCard({ product }: { product: Product }) {
  const isInDevelopment = isProductInDevelopment(product);
  const isLive = isProductLive(product);

  const details = isInDevelopment ? "See progress" : "Learn more";
  const entry = productIcons[product.slug];
  const Icon = entry?.icon ?? Blocks;
  const inner = (
    <>
      <div className={styles.heading}>
        <span className={cn(styles.icon, entry?.color ?? "text-primary")}>
          <Icon size={26} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <span className={cn(styles.status, isInDevelopment && styles.inDevelopment)}>
          {product.status}
        </span>
      </div>
      <h3 className={cn("font-display font-semibold tracking-tight", styles.name)}>
        {product.name}
      </h3>
      <p className={styles.description}>{product.task ?? product.title}</p>
    </>
  );

  return (
    <div className={styles.card}>
      {isLive ? (
        <a href={`/products/${product.slug}`} className={styles.primary}>
          {inner}
        </a>
      ) : inner}
      <div className={styles.footer}>
        {isLive && (
          <OutboundLink
            href={product.url}
            aria-label={`Visit site: ${product.name}`}
            target="_blank"
            rel="noopener noreferrer"
            trackingTarget={product.slug}
            trackingContext="product_grid_visit"
            trackingUrl={product.url}
            className={styles.action}
          >
            Visit site
            <ArrowUpRight size={16} aria-hidden="true" />
          </OutboundLink>
        )}
        <a
          href={`/products/${product.slug}`}
          aria-label={`${details}: ${product.name}`}
          className={styles.action}
          data-testid={isInDevelopment ? "coming-soon-see-progress" : undefined}
        >
          {details}
          <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

type GridProduct = Product & { audiences?: string[] };

export function ProductGrid({ products }: { products: GridProduct[] }) {
  const [activeCategory, setActiveCategoryState] = useState<
    ProductCategory | "All"
  >("All");
  const [query, setQuery] = useState("");
  // Keep the active filter in the URL (`?category=AI`) so a filtered view can
  // be reloaded, bookmarked or shared. Read on mount (after hydration, so the
  // static export still matches) and write back with replaceState on click.
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get(
      CATEGORY_QUERY_PARAM
    );
    // Restore a shared/reloaded search (`?q=ai`) alongside the category.
    const initialQuery = new URLSearchParams(window.location.search).get(
      SEARCH_QUERY_PARAM
    );
    if (initialQuery) setQuery(initialQuery);
    const hasCategory =
      !!param && (productCategories as string[]).includes(param);
    if (hasCategory) setActiveCategoryState(param as ProductCategory);
    // A shared /?category=AI or /?q=forge link should land on the filtered
    // cards, not the hero.
    if (hasCategory || initialQuery?.trim()) {
      // Skip when the URL already carries a hash (e.g. #contact) so we never
      // override an explicit anchor.
      if (!window.location.hash) {
        document
          .getElementById(PRODUCTS_SECTION_ID)
          ?.scrollIntoView({ behavior: "auto", block: "start" });
      }
    }
  }, []);
  const setActiveCategory = (category: ProductCategory | "All") => {
    setActiveCategoryState(category);
    const url = new URL(window.location.href);
    if (category === "All") {
      url.searchParams.delete(CATEGORY_QUERY_PARAM);
    } else {
      url.searchParams.set(CATEGORY_QUERY_PARAM, category);
    }
    window.history.replaceState(window.history.state, "", url);
  };
  // Mirror the search box into `?q=` (like `?category=`) so a searched view
  // can be reloaded, bookmarked or shared.
  const updateQuery = (next: string) => {
    setQuery(next);
    window.history.replaceState(
      window.history.state,
      "",
      withSearchQueryParam(new URL(window.location.href), next)
    );
  };
  const categoryCounts = useMemo(() => {
    return products.reduce<Partial<Record<ProductCategory, number>>>(
      (counts, product) => {
        counts[product.category] = (counts[product.category] ?? 0) + 1;
        return counts;
      },
      {}
    );
  }, [products]);
  const availableCategories = useMemo(
    () =>
      productCategories.filter(
        (category) => (categoryCounts[category] ?? 0) > 0
      ),
    [categoryCounts]
  );
  const filters: Array<ProductCategory | "All"> = [
    "All",
    ...availableCategories,
  ];
  const categoryProducts =
    activeCategory === "All"
      ? products
      : products.filter((product) => product.category === activeCategory);
  // Free-text search narrows the active category by name/title/task/
  // description/tags/longDescription substring so a user can type a tool name,
  // a word printed on the card, or a word that only appears on the product
  // detail page, instead of clicking tabs.
  // Product items carry longDescription (lib/site-data.ts Product), which
  // SearchableProduct picks up, so the detail-page copy is searchable too.
  const filteredProducts = filterProductsByQuery(categoryProducts, query);
  const hasQuery = query.trim().length > 0;
  // One stray or misspelled word ("drawio zzz") should not empty the grid:
  // when the strict AND match finds nothing, list what the query finds with
  // one word dropped, under an explicit "showing results for" hint.
  // A search that only misses because of the selected category must not claim
  // that nothing matches: count the matches elsewhere and offer them.
  const elsewhereCount =
    filteredProducts.length === 0 && hasQuery && activeCategory !== "All"
      ? filterProductsByQuery(products, query).length
      : 0;
  const suggestion =
    filteredProducts.length === 0 && hasQuery && elsewhereCount === 0
      ? suggestProductQuery(categoryProducts, query)
      : null;
  // The same goes for a typo: if its correction only finds products under
  // other tabs, offer that instead of saying nothing matches.
  const elsewhereSuggestion =
    filteredProducts.length === 0 &&
    hasQuery &&
    elsewhereCount === 0 &&
    !suggestion &&
    activeCategory !== "All"
      ? suggestProductQuery(products, query)
      : null;
  const shownProducts = suggestion ? suggestion.products : filteredProducts;

  return (
    <div>
      <div className={styles.controls}>
        <div
          role="group"
          aria-label="Filter products by category"
          className={styles.filters}
        >
          {filters.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
              className={styles.filter}
            >
              {category === "All" ? "All products" : category}{" "}
              <span className={styles.count}>
                {category === "All" ? products.length : categoryCounts[category]}
              </span>
            </button>
          ))}
        </div>
        <label htmlFor="product-search" className={styles.search}>
          <span className="sr-only">Search products by name or description</span>
          <Search size={18} aria-hidden="true" />
          <input
            id="product-search"
            type="search"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            placeholder="Search products…"
            autoComplete="off"
            data-testid="product-search"
          />
        </label>
      </div>
      <p aria-live="polite" className="sr-only">
        Showing {shownProducts.length} of {products.length} products
      </p>
      {filteredProducts.length === 0 && (
        <p
          role="status"
          data-testid="product-grid-empty"
          className={cn(
            styles.empty,
            suggestion ? "mb-4" : "py-4"
          )}
        >
          {elsewhereCount > 0 ? (
            <>
              No products in {activeCategory} match “{query.trim()}”.{" "}
              <button
                type="button"
                data-testid="product-search-all-categories"
                onClick={() => setActiveCategory("All")}
                className="text-primary"
              >
                Show {elsewhereCount} {elsewhereCount === 1 ? "match" : "matches"} in
                other categories
              </button>{" "}
              <span aria-hidden="true">·</span>
            </>
          ) : elsewhereSuggestion ? (
            <>
              No products in {activeCategory} match “{query.trim()}”.{" "}
              <button
                type="button"
                data-testid="product-search-suggestion-all-categories"
                onClick={() => {
                  updateQuery(elsewhereSuggestion.query);
                  setActiveCategory("All");
                }}
                className="text-primary"
              >
                Search all categories for “{elsewhereSuggestion.query}”
              </button>{" "}
              <span aria-hidden="true">·</span>
            </>
          ) : hasQuery ? (
            suggestion ? (
              <>
                No products match “{query.trim()}”. Showing results for{" "}
                <button
                  type="button"
                  data-testid="product-search-suggestion"
                  onClick={() => updateQuery(suggestion.query)}
                  className="text-foreground"
                >
                  “{suggestion.query}”
                </button>{" "}
                instead.
              </>
            ) : (
              `No products match “${query.trim()}”.`
            )
          ) : (
            "No products in this category yet."
          )}{" "}
          <button
            type="button"
            onClick={() => {
              updateQuery("");
              setActiveCategory("All");
            }}
            className="text-primary"
          >
            Show all products
          </button>
        </p>
      )}
      <div className={styles.grid}>
        {shownProducts.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </div>
  );
}
