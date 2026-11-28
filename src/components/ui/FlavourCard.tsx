"use client";

/**
 * Product card built around the cut-out can.
 *
 * Replaces the old card, which showed the square product photograph complete
 * with its painted swirl background - four of them side by side read as four
 * unrelated posters rather than one product range. With the background
 * removed, the can sits on the page itself and the flavour colour does the
 * work behind it.
 */

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

export interface FlavourCardProps {
  name: string;
  slug: string;
  /** Hex from the product record. */
  color: string;
  tagline?: string;
  price?: string;
  href?: string;
  priority?: boolean;
}

export function FlavourCard({
  name,
  slug,
  color,
  tagline,
  price,
  href,
  priority = false,
}: FlavourCardProps) {
  const reduced = useReducedMotion();
  const target = href ?? `/shop`;

  return (
    <Link href={target} className="group block focus-visible:outline-none">
      <motion.article
        whileHover={reduced ? undefined : { y: -8 }}
        transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
        className="card relative flex h-full flex-col overflow-hidden p-6 pb-7"
      >
        {/* Flavour wash. Sits behind the can and lifts on hover. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-2/3 opacity-25 blur-3xl transition-opacity duration-500 group-hover:opacity-45"
          style={{ background: `radial-gradient(60% 60% at 50% 30%, ${color}, transparent 70%)` }}
        />

        <div className="relative mx-auto flex h-56 w-full items-end justify-center md:h-64">
          <motion.div
            animate={reduced ? undefined : { y: [0, -9, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="relative h-full w-auto"
          >
            <Image
              src={`/images/can-${slug}.png`}
              alt={`${name} can`}
              width={336}
              height={746}
              priority={priority}
              className="h-full w-auto object-contain drop-shadow-[0_26px_40px_rgba(0,0,0,0.55)]"
            />
          </motion.div>
        </div>

        <div className="relative mt-7">
          <h3 className="font-display text-lg uppercase leading-[1.05] tracking-tight text-foreground md:text-xl">
            {name}
          </h3>
          {tagline && <p className="mt-2 text-sm leading-relaxed text-muted">{tagline}</p>}

          <div className="mt-5 flex items-center justify-between">
            {price && <span className="text-sm font-bold text-foreground">{price}</span>}
            <span
              className={cn(
                "inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest",
                "text-muted transition-colors duration-300 group-hover:text-energy",
              )}
            >
              View
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </motion.article>
    </Link>
  );
}

export default FlavourCard;
