import Link from "next/link";

export function AboutSection() {
  return (
    <section id="about" className="border-t">
      {/* Preserve bookmarks to the former story, timeline and AI sections. */}
      <div id="our-story" className="mx-auto grid max-w-7xl scroll-mt-16 gap-5 px-4 py-14 sm:px-6 lg:grid-cols-3 lg:gap-16 lg:px-8 lg:py-20">
        <h2 id="journey" className="scroll-mt-24 text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          About Lamplit Labs
        </h2>
        <p className="max-w-2xl text-pretty text-lg leading-8 text-muted-foreground lg:col-span-2">
          Lamplit Labs started in 2020 as a side project called bitesinbyte.
          Today we build software in Germany, including a free citizenship test
          app and Hive, an open-source tool for running coding agents. Our AI lab,{" "}
          <Link id="ai" href="/ai" className="scroll-mt-32 text-primary underline underline-offset-4">
            Lamplit Light
          </Link>
          , develops small models you can run on your own hardware.
        </p>
      </div>
    </section>
  );
}
