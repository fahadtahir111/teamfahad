import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Page section with consistent rhythm.
 *
 * Vertical spacing and the max width were being re-typed on every page with
 * slightly different values, which is why sections never lined up with each
 * other. This fixes both in one place.
 */
export interface SectionProps {
  children: ReactNode;
  className?: string;
  /** Narrower measure for text-led sections. */
  width?: "default" | "narrow" | "wide" | "full";
  /** Vertical padding scale. */
  space?: "sm" | "md" | "lg";
  id?: string;
}

const WIDTHS = {
  narrow: "max-w-3xl",
  default: "max-w-6xl",
  wide: "max-w-7xl",
  full: "max-w-none",
} as const;

const SPACES = {
  sm: "py-14 md:py-20",
  md: "py-20 md:py-28",
  lg: "py-28 md:py-40",
} as const;

export function Section({
  children,
  className,
  width = "default",
  space = "md",
  id,
}: SectionProps) {
  return (
    <section id={id} className={cn("relative px-5 md:px-8", SPACES[space], className)}>
      <div className={cn("mx-auto w-full", WIDTHS[width])}>{children}</div>
    </section>
  );
}

export default Section;
