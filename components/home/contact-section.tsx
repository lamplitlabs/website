import { Github } from "lucide-react";
import { OutboundLink } from "@/components/outbound-link";
import { socialPlatforms } from "@/components/social-platforms";
import { CopyEmailButton } from "@/components/home/copy-email-button";
import { RevealSection } from "@/components/home/reveal-section";
import { SectionHeading } from "@/components/home/section-heading";
import { contactEmail, socialLinks } from "@/lib/site-data";

const quietLink =
  "inline-flex items-center gap-2 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function ContactSection() {
  return (
    <section id="contact" className="border-t">
      <div className="mx-auto grid max-w-7xl gap-x-[min(4rem,5vw)] gap-y-12 px-4 py-24 sm:px-6 lg:grid-cols-12 lg:px-8">
        <RevealSection className="min-w-0 lg:col-span-4">
          <SectionHeading
            label="Contact"
            title="Get in touch"
            lead="Have a question, a suggestion, or something to build together? Write to us."
          />
        </RevealSection>

        <RevealSection className="min-w-0 lg:col-span-8">
          <p className="text-sm text-muted-foreground">
            For products, partnerships and Forge pilots
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-4">
            <OutboundLink
              href={`mailto:${contactEmail}`}
              className="max-w-full rounded-sm font-display text-[clamp(1.25rem,7.4vw,2.5rem)] font-semibold tracking-tight text-foreground underline decoration-primary decoration-2 underline-offset-[0.25em] transition-colors [overflow-wrap:anywhere] hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              trackingTarget={contactEmail}
              trackingContext="contact_email"
              trackingUrl={`mailto:${contactEmail}`}
            >
              {contactEmail}
            </OutboundLink>
            <CopyEmailButton email={contactEmail} />
          </div>
          <p
            data-testid="contact-response-note"
            className="mt-5 text-base text-muted-foreground"
          >
            We read every message and usually reply within a few business
            days.
          </p>

          <ul className="mt-12 flex flex-wrap gap-x-7 gap-y-3 border-t border-border pt-6">
            <li>
              <OutboundLink
                href="https://github.com/lamplitlabs"
                target="_blank"
                rel="noopener noreferrer"
                className={quietLink}
                trackingTarget="github"
                trackingContext="contact_link"
                trackingUrl="https://github.com/lamplitlabs"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                GitHub
              </OutboundLink>
            </li>
            {socialPlatforms.map(({ key, label, icon: Icon }) => (
              <li key={key}>
                <OutboundLink
                  href={socialLinks[key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className={quietLink}
                  trackingTarget={key}
                  trackingContext="contact_link"
                  trackingUrl={socialLinks[key]}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </OutboundLink>
              </li>
            ))}
          </ul>
        </RevealSection>
      </div>
    </section>
  );
}
