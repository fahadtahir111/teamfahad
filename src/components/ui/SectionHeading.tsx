import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Eyebrow + headline + lead, in one consistent block.
 *
 * Every page had its own heading stack at a different size and tracking.
 */
export interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div className={cn(centered && "mx-auto text-center", "max-w-2xl", className)}>
      {eyebrow && (
        <p className={cn("eyebrow mb-4 flex items-center gap-3", centered && "justify-center")}>
          <span aria-hidden="true" className="h-px w-8 bg-energy" />
          {eyebrow}
        </p>
      )}
      <h2 className="text-balance font-display text-3xl uppercase leading-[0.95] tracking-tight text-foreground md:text-5xl">
        {title}
      </h2>
      {lead && (
        <p className="mt-5 text-sm leading-relaxed text-muted md:text-base">{lead}</p>
      )}
    </div>
  );
}

export default SectionHeading;
