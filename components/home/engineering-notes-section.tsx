import { RevealSection } from "@/components/home/reveal-section";
import { SectionHeading } from "@/components/home/section-heading";
import { blogUrl, engineeringNotes } from "@/lib/engineering-notes";

function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function EngineeringNotesSection() {
  const [lead, ...rest] = engineeringNotes;
  return (
    <section id="engineering" className="border-t" aria-label="Engineering notes">
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <RevealSection className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            label="Engineering notes"
            title="Measured, not guessed"
            lead="Original studies from our engineering blog: what we tried, the numbers, and what held up."
          />
          <a
            href={blogUrl}
            className="shrink-0 text-sm font-medium underline underline-offset-4 hover:text-primary"
          >
            All articles →
          </a>
        </RevealSection>

        <RevealSection className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <article className="group lg:col-span-7">
            <a href={lead.url} className="block">
              <img
                src={lead.image}
                alt={lead.imageAlt}
                width={1500}
                height={788}
                loading="lazy"
                className="aspect-[1500/788] w-full rounded-lg border border-border object-cover"
              />
              <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-primary">
                Lead study · {lead.topic} · <time dateTime={lead.date}>{formatDate(lead.date)}</time>
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight group-hover:underline sm:text-3xl">
                {lead.title}
              </h3>
              <p className="mt-3 text-base leading-7 text-muted-foreground">{lead.summary}</p>
            </a>
          </article>

          <ul className="grid grid-cols-1 gap-6 lg:col-span-5" aria-label="More recent articles">
            {rest.map((note) => (
              <li key={note.url} className="border-t border-border pt-6 first:border-t-0 first:pt-0">
                <a href={note.url} className="group flex flex-wrap items-start gap-4">
                  <img
                    src={note.image}
                    alt=""
                    width={1500}
                    height={788}
                    loading="lazy"
                    className="aspect-[1500/788] w-28 rounded-md border border-border object-cover sm:w-36"
                  />
                  <div className="min-w-0 flex-1 basis-36 break-words">
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                      {note.topic} · <time dateTime={note.date}>{formatDate(note.date)}</time>
                    </p>
                    <h3 className="mt-1 font-display text-base font-semibold leading-snug group-hover:underline">
                      {note.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{note.summary}</p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </RevealSection>
      </div>
    </section>
  );
}
