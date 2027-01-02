"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Menu, X } from "lucide-react";
import { LampToggle } from "@/components/lamp-toggle";
import { Logo } from "@/components/logo";
import { SkipLink } from "@/components/skip-link";
import { currentSection } from "@/lib/current-section";
import { navLinks } from "@/lib/site-data";

export function Header() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const closeMobileMenuOnDesktop = () => {
      if (desktopQuery.matches) {
        setMobileMenuOpen(false);
      }
    };

    desktopQuery.addEventListener("change", closeMobileMenuOnDesktop);
    closeMobileMenuOnDesktop();
    return () =>
      desktopQuery.removeEventListener("change", closeMobileMenuOnDesktop);
  }, []);

  useEffect(() => {
    const sectionIds = ["products", "engineering", "about", "contact"];
    const observers: IntersectionObserver[] = [];
    const inBand = new Set<string>();

    for (const id of sectionIds) {
      const element = document.getElementById(id);
      if (!element) {
        continue;
      }

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            inBand.add(id);
          } else {
            inBand.delete(id);
          }
          setActiveSection(currentSection(sectionIds, inBand));
        },
        { rootMargin: "-80px 0px -75% 0px" }
      );

      observer.observe(element);
      observers.push(observer);
    }

    return () => observers.forEach((observer) => observer.disconnect());
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayTheme = mounted ? theme : "dark";

  return (
    <>
      <SkipLink />
      <header className="fixed inset-x-0 top-0 z-50 border-b bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between overflow-visible px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 rounded-lg transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Logo className="h-8 w-8" lit={displayTheme !== "dark"} />
            <span className="text-lg font-semibold tracking-tight">
              Lamplit Labs
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => {
              const isActive =
                !link.external && link.href === `#${activeSection}`;

              return (
                <a
                  key={link.label}
                  href={link.href}
                  aria-current={isActive ? "location" : undefined}
                  {...(link.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className={`relative rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background after:absolute after:inset-x-1 after:bottom-0 after:h-[2px] after:origin-center after:bg-primary after:transition-transform after:duration-300 ${
                    isActive
                      ? "text-foreground after:scale-x-100"
                      : "text-muted-foreground hover:text-foreground after:scale-x-0 hover:after:scale-x-100"
                  }`}
                >
                  {link.label}
                  {link.label === "AI" && (
                    <span
                      aria-hidden
                      className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-primary align-middle"
                    />
                  )}
                </a>
              );
            })}
            <div className="ml-2">
              <LampToggle theme={displayTheme} setTheme={setTheme} />
            </div>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <LampToggle theme={displayTheme} setTheme={setTheme} />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="mobile-menu-enter border-t border-border/60 bg-background/95 px-4 pb-5 pt-3 md:hidden">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                {...(link.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="block rounded-md px-3 py-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {link.label}
                {link.label === "AI" && (
                  <span
                    aria-hidden
                    className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-primary align-middle"
                  />
                )}
              </a>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
