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
 * The homepage hero: what we build, said on a photograph of who we build it
 * for, and the company's four facts on the page under it
 * (docs/features/homepage-photo-hero.md).
 *
 * tests/hero-copy.test.mjs reads this file: every product area the paragraph
 * names must exist in the catalogue.
 */
export function HeroSection() {
  return (
    <section className="relative">
      <HeroStories>
        <div className="on-photo">
          <a
            href="#ai"
            className={`hero-entrance hero-entrance-1 group inline-flex max-w-full items-center gap-x-2 rounded-full border border-border bg-white/5 px-3.5 py-1.5 text-sm text-muted-foreground backdrop-blur-sm transition-colors hover:text-foreground ${focusRing}`}
          >
            <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <span className="font-medium text-foreground">New: Lamplit Light</span>
            {/* On a phone the pill keeps to one line: the name and the arrow. */}
            <span className="hidden sm:inline">AI that runs where you are</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform motion-safe:group-hover:translate-x-0.5"
              aria-hidden
            />
          </a>

          <h1 className="hero-entrance hero-entrance-2 mt-6 text-balance font-display text-[2.75rem] font-medium leading-[1.03] tracking-[-0.035em] sm:text-6xl lg:text-[clamp(3.75rem,5.5vw,5.25rem)]">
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
              className={`inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 ${focusRing}`}
            >
              Explore products
              <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
            <a
              href="#our-story"
              className={`inline-flex h-12 items-center rounded-lg border border-border bg-white/5 px-6 text-sm font-semibold text-foreground backdrop-blur-sm transition-colors hover:bg-white/10 ${focusRing}`}
            >
              Our story
            </a>
          </div>
        </div>
      </HeroStories>

      <div className="border-b">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-x-8 gap-y-8 px-4 py-10 sm:grid-cols-4 sm:px-6 lg:px-8 lg:py-12">
          {facts.map((fact) => (
            <div key={fact.label} className="flex min-w-0 flex-col-reverse gap-1.5">
              <dt className="text-sm text-muted-foreground">{fact.label}</dt>
              {/* The size follows a narrow window, so "Germany" stays inside
                  its column at 320px. */}
              <dd className="font-display text-[clamp(1.75rem,9vw,2.25rem)] font-medium leading-tight tracking-tight lg:text-[2.75rem] lg:leading-none">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
