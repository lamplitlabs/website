import { RevealSection } from "@/components/home/reveal-section";
import { SectionHeading } from "@/components/home/section-heading";

const aboutItems = [
  {
    title: "One problem per product",
    desc: "Every product starts from a specific problem someone has, and is built to solve that and little else.",
  },
  {
    title: "Thousands of users",
    desc: "Our tools are used by thousands of people across Germany and beyond, every day.",
  },
  {
    title: "Germany and beyond",
    desc: "Self-hosted AI models, medical exam prep, citizenship tools and developer tools: built locally, used globally.",
  },
  {
    title: "Accessible first",
    desc: "We are committed to keeping our tools accessible, and free where possible.",
  },
];

export function AboutSection() {
  return (
    <section id="about" className="border-t">
      <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-12 px-4 py-24 sm:px-6 lg:grid-cols-12 lg:px-8">
        <RevealSection className="lg:col-span-4">
          <SectionHeading
            label="About"
            title="Who we are"
            lead="Lamplit Labs builds Forge, custom small AI models you can self-host, alongside practical tools for education, developer workflows, and compliance."
          />
        </RevealSection>

        <RevealSection className="lg:col-span-8">
          <dl className="grid gap-x-12 sm:grid-cols-2">
            {aboutItems.map((item) => (
              <div key={item.title} className="border-t border-border py-7">
                <dt className="font-display text-xl font-semibold tracking-tight">
                  {item.title}
                </dt>
                <dd className="mt-3 text-base leading-7 text-muted-foreground">
                  {item.desc}
                </dd>
              </div>
            ))}
          </dl>
        </RevealSection>
      </div>
    </section>
  );
}
