import { ArrowRight } from "lucide-react";
import { HeroStories } from "@/components/home/hero-stories";
import { isProductLive, products } from "@/lib/site-data";

// Counts are read from the catalogue so they cannot go stale.
const facts = [
  { value: String(products.length), label: "products" },
  { value: String(products.filter(isProductLive).length), label: "live today" },
  { value: "2020", label: "building since" },
  { value: "Germany", label: "where we build" },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * The homepage hero: what we build on the left, who we build it for on the
 * right (docs/features/homepage-lamplit-windows-hero.md).
 *
 * tests/hero-copy.test.mjs reads this file: every product area the paragraph
 * names must exist in the catalogue.
 */
export function HeroSection() {
  return (
    <section className="hero-windows-light relative isolate overflow-hidden pb-16 pt-24 sm:pt-28 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:pb-14 lg:pt-24">
      <div className="mx-auto grid w-full max-w-7xl gap-x-16 gap-y-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:px-8">
        <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
          <a
            href="#ai"
            className={`hero-entrance hero-entrance-1 group inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground ${focusRing}`}
          >
            <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <span className="font-medium text-foreground">New: Lamplit Light</span>
            <span>AI that runs where you are</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform motion-safe:group-hover:translate-x-0.5"
              aria-hidden
            />
          </a>

          <h1 className="hero-entrance hero-entrance-2 mt-6 text-balance font-display text-[2.75rem] font-semibold leading-[1.04] tracking-[-0.03em] sm:text-6xl lg:text-[clamp(3.25rem,4.7vw,4.25rem)]">
            Practical tools for{" "}
            <span className="lamplit-text">real problems</span>
          </h1>

          <p className="hero-entrance hero-entrance-3 mt-6 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Software for people with something real to get done: medical exam
            prep, citizenship tools, Azure and compliance references, developer
            utilities, and an AI lab, Lamplit Light, whose models run on your
            own hardware.
          </p>

          <div className="hero-entrance hero-entrance-4 mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#products"
              className={`inline-flex items-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 ${focusRing}`}
            >
              Explore products
            </a>
            <a
              href="#our-story"
              className={`inline-flex items-center rounded-lg border border-border px-6 py-3 text-sm font-medium text-foreground transition-colors hover:border-foreground/40 ${focusRing}`}
            >
              Our story
            </a>
          </div>
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
          <HeroStories />
        </div>

        <dl className="hero-entrance hero-entrance-5 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-border pt-6 sm:grid-cols-4 lg:col-start-1 lg:row-start-2 lg:self-start">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col-reverse gap-1">
              <dt className="text-sm text-muted-foreground">{fact.label}</dt>
              <dd className="font-display text-2xl font-semibold tracking-tight">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
