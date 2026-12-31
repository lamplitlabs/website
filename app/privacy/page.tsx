import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { Footer } from "@/components/home/footer";
import { ProductLegalList } from "@/components/legal/product-legal-list";
import { contactEmail, navLinkHref, navLinks } from "@/lib/site-data";
import { CONSENT_KEY } from "@/lib/consent-storage";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy & Cookies",
  description:
    "What Lamplit Labs collects when you visit lamplitlabs.com, which analytics run, how the cookie choice is stored, and where each app's own privacy policy is.",
});

// Plain-language explanation of the analytics the site actually runs. Keep
// this page in step with app/layout.tsx (Plausible), components/google-analytics.tsx
// (GA4 behind consent) and lib/consent-storage.ts (where the choice is kept).
export default function PrivacyPage() {
  return (
    <>
      <SiteNav>
        <ul className="flex flex-wrap items-center justify-end gap-x-2.5 text-sm text-muted-foreground sm:gap-x-4">
          {navLinks.map((link) => (
            <li key={link.label}>
              <Link
                href={navLinkHref(link)}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                className="transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </SiteNav>

      <main id="main-content" className="mx-auto max-w-3xl px-4 py-16 [overflow-wrap:anywhere]">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to home
        </Link>

        <p className="mono-label mb-2 text-primary">Privacy &amp; cookies</p>
        <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
          What this site collects, and why
        </h1>
        <p className="mb-10 text-muted-foreground">
          lamplitlabs.com is a static website. It has no accounts, no forms and
          no payments, so the only data it handles is anonymous usage
          analytics. This page explains exactly what runs and what the cookie
          banner controls.
        </p>

        <section className="space-y-10 text-sm leading-relaxed sm:text-base">
          <div>
            <h2 className="mb-2 text-xl font-semibold">Always on: cookieless page counts</h2>
            <p className="text-muted-foreground">
              Every page view is counted with{" "}
              <a
                href="https://plausible.io/data-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-foreground"
              >
                Plausible Analytics
              </a>
              . Plausible sets no cookies, stores no persistent identifier and
              reports only aggregate numbers (pages visited, referrer, country,
              device type). Because nothing is stored on your device, this
              does not need your consent and runs whether you accept or
              decline the banner.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">Only if you accept: Google Analytics</h2>
            <p className="text-muted-foreground">
              If you click <strong>Accept</strong> on the cookie banner, the
              site also loads Google Analytics 4. Google Analytics uses
              cookies to recognise returning visits and to measure which
              products and outbound links get used, which helps us decide what
              to build next. If you click <strong>Decline</strong>, or do not
              answer, Google Analytics is never loaded and no analytics cookie
              is set.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">How your choice is remembered</h2>
            <p className="text-muted-foreground">
              Your Accept or Decline choice is saved in your browser&apos;s
              local storage under the key <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{CONSENT_KEY}</code>{" "}
              so the banner does not reappear on every page. If you switch
              between the light and dark theme, that choice is saved there too,
              under the key <code className="rounded bg-muted px-1.5 py-0.5 text-xs">theme</code>, so
              the site looks the same next time. Neither is sent to us. To
              change your cookie choice, use the <strong>Cookie settings</strong> link in the footer: it
              forgets your choice and shows the banner again right away.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">No advertising on this site</h2>
            <p className="text-muted-foreground">
              lamplitlabs.com shows no ads and loads no advertising script.
              Its page head carries a Google AdSense account tag only so
              Google can confirm that we own the domain; the tag is plain
              text, sends nothing and sets no cookie.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">Our engineering blog and its ads</h2>
            <p className="mb-4 text-muted-foreground">
              The homepage links to articles on our engineering blog,{" "}
              <a
                href="https://blogs.lamplitlabs.com/"
                className="underline underline-offset-4 hover:text-foreground"
              >
                blogs.lamplitlabs.com
              </a>
              , a separate site with its own privacy notice. Following a link
              there is the first time any of the following can apply; reading
              this site does not trigger it.
            </p>
            <ul className="mb-4 list-disc space-y-2 pl-5 text-muted-foreground">
              <li>
                The blog may show ads through Google AdSense. Google and other
                third-party vendors use cookies to serve ads based on your
                prior visits to the blog and other websites.
              </li>
              <li>
                Google&apos;s advertising cookies let Google and its partners
                serve ads based on those visits. Which partners and how they
                use data is described in{" "}
                <a
                  href="https://policies.google.com/technologies/partner-sites"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-foreground"
                >
                  how Google uses information from sites that use its services
                </a>
                .
              </li>
              <li>
                Where the law asks for consent (for example in the EEA, the UK
                and Switzerland), the blog asks before personalised ads or
                advertising cookies are used, and you can change that choice
                on the blog.
              </li>
              <li>
                You can turn personalised advertising off in{" "}
                <a
                  href="https://adssettings.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-foreground"
                >
                  Google&apos;s Ad Settings
                </a>
                , and opt out of other vendors&apos; personalised ads at{" "}
                <a
                  href="https://www.aboutads.info/choices/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-foreground"
                >
                  aboutads.info
                </a>{" "}
                or{" "}
                <a
                  href="https://www.youronlinechoices.eu/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-foreground"
                >
                  youronlinechoices.eu
                </a>
                .
              </li>
            </ul>
            <p className="text-muted-foreground">
              The details are in the{" "}
              <a
                href="https://blogs.lamplitlabs.com/privacy/"
                className="underline underline-offset-4 hover:text-foreground"
              >
                blog&apos;s privacy notice
              </a>
              .
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">Our apps</h2>
            <p className="mb-4 text-muted-foreground">
              Our apps run on their own domains. Each app&apos;s own privacy
              policy covers that app, including what it collects when you use
              it or buy from it; this page covers only lamplitlabs.com. Every
              app is listed once, and where an app has no privacy policy of
              its own, the list says so. The terms of each app are on the{" "}
              <Link href="/terms" className="underline underline-offset-4 hover:text-foreground">
                terms page
              </Link>
              .
            </p>
            <ProductLegalList kinds={["privacy"]} />
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">Links to other sites</h2>
            <p className="text-muted-foreground">
              Links to our apps, and to GitHub or social profiles, open those
              sites, which this page does not cover.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">Questions</h2>
            <p className="text-muted-foreground">
              Ask us at{" "}
              <a
                href={`mailto:${contactEmail}`}
                className="underline underline-offset-4 hover:text-foreground"
              >
                {contactEmail}
              </a>
              .
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
