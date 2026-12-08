import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The one title style every homepage section uses. */
export const sectionTitleClass =
  "font-display text-3xl font-semibold tracking-tight sm:text-4xl";

/** The small label above a section title. */
export function SectionLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={cn("mono-label text-primary", className)}>{children}</p>;
}

/**
 * Label, title and an optional lead, the same on every homepage section
 * (docs/features/homepage-lamplit-windows-hero.md, kept by
 * docs/features/homepage-photo-hero.md). Sections whose content is
 * centred (the product grid, the timeline) centre the heading too.
 */
export function SectionHeading({
  label,
  title,
  lead,
  align = "left",
  className,
}: {
  label: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  const centered = align === "center";
  return (
    <div className={cn(centered && "text-center", className)}>
      <SectionLabel>{label}</SectionLabel>
      <h2 className={cn(sectionTitleClass, "mt-4 text-balance")}>{title}</h2>
      {lead ? (
        <p
          className={cn(
            "mt-4 text-pretty text-lg text-muted-foreground",
            centered ? "mx-auto max-w-2xl" : "max-w-xl",
          )}
        >
          {lead}
        </p>
      ) : null}
    </div>
  );
}
