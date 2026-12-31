import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { Footer } from "@/components/home/footer";
import { ProductLegalList } from "@/components/legal/product-legal-list";
import { company, contactEmail, navLinkHref, navLinks } from "@/lib/site-data";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  path: "/terms",
  title: "Terms",
  description:
    "Lamplit Labs makes several apps, and each has its own terms. Find the terms, privacy policy and refund policy of the app you use or buy from.",
});

// The company terms page that Stripe's one terms address points to. It names
// the company and sends a buyer on to the terms of the app they buy from; the
// links come from `productLegal` in lib/site-data.ts
// (docs/features/company-legal-pages.md). Identity: company in lib/site-data.ts.
export default function TermsPage() {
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

        <p className="mono-label mb-2 text-primary">Terms</p>
        <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
          Each app has its own terms
        </h1>
        <p className="mb-10 text-muted-foreground">
          {company.name} makes several apps. Each app has its own terms, and
          they apply when you use that app or buy from it. Find the app below
          to read its terms, its privacy policy and, where it has one, its
          refund policy.
        </p>

        <section className="space-y-10 text-sm leading-relaxed sm:text-base">
          <div>
            <h2 className="mb-2 text-xl font-semibold">Who we are</h2>
            <address className="not-italic text-muted-foreground" data-testid="company-identity">
              {company.name}, owner {company.owner}
              <br />
              {company.address.join(", ")}
              <br />
              <a
                href={`mailto:${contactEmail}`}
                className="underline underline-offset-4 hover:text-foreground"
              >
                {contactEmail}
              </a>
            </address>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">Our apps and their terms</h2>
            <p className="mb-4 text-muted-foreground">
              Every app we make is listed once. Where an app has no terms or no
              privacy policy of its own, the list says so.
            </p>
            <ProductLegalList kinds={["terms", "privacy", "refund", "legalNotice"]} />
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">Payments</h2>
            <p className="text-muted-foreground">
              When you pay for something in one of our apps, the payment page
              names the app and {company.name}. The terms of that app, and its
              refund policy where it has one, apply to the purchase.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">This website</h2>
            <p className="text-muted-foreground">
              What lamplitlabs.com itself collects is on the{" "}
              <Link href="/privacy" className="underline underline-offset-4 hover:text-foreground">
                privacy page
              </Link>
              .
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
