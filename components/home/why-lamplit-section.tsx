import { RevealSection } from "@/components/home/reveal-section";
import { SectionHeading } from "@/components/home/section-heading";

export function WhyLamplitSection() {
  return (
    <section id="our-story" className="border-t">
      <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-12 px-4 py-24 sm:px-6 lg:grid-cols-12 lg:px-8">
        <RevealSection className="lg:col-span-4">
          <SectionHeading
            label="Our story"
            title={<>Why &ldquo;Lamplit Labs&rdquo;?</>}
          />
        </RevealSection>

        <RevealSection className="lg:col-span-8">
          {/* The dictionary entry the name comes from. */}
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <dfn className="font-display text-2xl font-semibold not-italic text-foreground">
              lamplit
            </dfn>
            <span className="font-mono">/&#712;lamp&#183;l&#618;t/</span>
            <em>adjective</em>
          </p>
          <p className="mt-4 max-w-3xl text-balance font-display text-3xl leading-[1.15] tracking-tight sm:text-[2.5rem]">
            Illuminated by the light of a lamp.
          </p>

          <div className="mt-12 grid gap-x-12 gap-y-6 text-pretty border-t border-border pt-8 text-base leading-7 text-muted-foreground sm:grid-cols-2">
            <p>
              We chose{" "}
              <strong className="font-medium text-foreground">
                &ldquo;Lamplit Labs&rdquo;
              </strong>{" "}
              because it describes how we work: put a focused light on one real
              problem, then build the practical tool that solves it.
            </p>
            <p>
              We started in 2020 as{" "}
              <span className="font-mono text-[0.9375rem] text-foreground">
                bitesinbyte
              </span>
              , a side project. It has grown into a lab that ships products
              used by thousands.
            </p>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
