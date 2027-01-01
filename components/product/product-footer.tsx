import Link from "next/link";
import { Logo } from "@/components/logo";
import { CookieSettingsButton } from "@/components/cookie-consent";

// py-1 keeps each control at least 24px tall (WCAG 2.2 target size).
const legalLinkClassName =
  "py-1 underline underline-offset-4 transition-colors hover:text-foreground";

export function ProductFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto max-w-5xl px-4 py-8 text-center text-sm text-muted-foreground">
        <Link
          href="/"
          className="inline-flex items-center gap-2 py-1 transition-colors hover:text-foreground"
        >
          <Logo className="h-5 w-5" />
          Lamplit Labs
        </Link>
        <p className="mt-2">
          &copy; {new Date().getFullYear()} Lamplit Labs. All rights reserved.
        </p>
        <p className="mt-2 flex flex-wrap items-center justify-center gap-x-4">
          <Link href="/privacy" className={legalLinkClassName}>
            Privacy
          </Link>
          <Link href="/terms" className={legalLinkClassName}>
            Terms
          </Link>
          <CookieSettingsButton className={legalLinkClassName} />
        </p>
      </div>
    </footer>
  );
}
