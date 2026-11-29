"use client";

/**
 * Split layout shared by sign in and sign up.
 *
 * The form sits on the left against the page's own dark ground; the right
 * half carries one of the brand lifestyle photographs, graded so the panel
 * reads as part of the page rather than a pasted-in picture. On narrow
 * screens the image drops away entirely — it is decoration, and a phone
 * should reach the form immediately.
 *
 * Both pages keep their own submit handlers; this supplies only the frame.
 */

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";

export interface AuthShellProps {
  eyebrow: string;
  title: ReactNode;
  lead?: string;
  /** Lifestyle photograph for the right panel. */
  image: string;
  imageAlt: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthShell({
  eyebrow,
  title,
  lead,
  image,
  imageAlt,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="relative min-h-screen">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Form side */}
        <div className="flex items-center justify-center px-5 py-28 md:px-10 lg:py-32">
          <div className="w-full max-w-sm">
            <Reveal>
              <Link
                href="/"
                className="font-display text-xl uppercase tracking-tight text-foreground"
              >
                BUBBLOE
              </Link>
            </Reveal>

            <Reveal delay={0.06}>
              <p className="eyebrow mt-12 flex items-center gap-3">
                <span aria-hidden="true" className="h-px w-8 bg-energy" />
                {eyebrow}
              </p>
            </Reveal>

            <Reveal delay={0.12}>
              <h1 className="mt-4 text-balance font-display text-3xl uppercase leading-[0.95] tracking-tight text-foreground md:text-4xl">
                {title}
              </h1>
            </Reveal>

            {lead && (
              <Reveal delay={0.18}>
                <p className="mt-4 text-sm leading-relaxed text-muted">{lead}</p>
              </Reveal>
            )}

            <Reveal delay={0.24}>
              <div className="mt-10">{children}</div>
            </Reveal>

            {footer && (
              <Reveal delay={0.3}>
                <div className="mt-8 text-sm text-muted">{footer}</div>
              </Reveal>
            )}
          </div>
        </div>

        {/* Image side */}
        <div className="relative hidden lg:block">
          <Image
            src={image}
            alt={imageAlt}
            fill
            sizes="50vw"
            priority
            className="object-cover"
          />
          {/* Grade toward the form so the seam between the halves is a
              gradient rather than a hard edge. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0B0A09] via-[#0B0A09]/35 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B0A09]/70 to-transparent"
          />
        </div>
      </div>
    </div>
  );
}

export default AuthShell;
