"use client";

/**
 * Product card.
 *
 * Uses the original product photograph — the can shot on its painted swirl —
 * rather than a cut-out. The swirl is part of how the pack is presented, so
 * the card frames the photo as a tile instead of floating a silhouette.
 *
 * The image sits in a fixed 4:5 well with `object-cover`, so four cards line
 * up exactly however the source files happen to be cropped.
 */

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface FlavourCardProps {
  name: string;
  /** Path to the product photograph, e.g. /images/peach.png */
  image: string;
  /** Hex from the product record, used for the hover wash. */
  color: string;
  tagline?: string;
  price?: string;
  href?: string;
  priority?: boolean;
}

export function FlavourCard({
  name,
  image,
  color,
  tagline,
  price,
  href = "/shop",
  priority = false,
}: FlavourCardProps) {
  const reduced = useReducedMotion();

  return (
    <Link href={href} className="group block focus-visible:outline-none">
      <motion.article
        whileHover={reduced ? undefined : { y: -6 }}
        transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
        className="card relative flex h-full flex-col overflow-hidden"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden">
          <Image
            src={image}
            alt={`${name} energy drink`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            priority={priority}
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105"
          />
          {/* Grade the foot of the photo so the type below always has a dark
              ground to sit on, whatever the artwork is doing there. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-surface-1 via-surface-1/10 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-30"
            style={{ background: `linear-gradient(to top, transparent 40%, ${color})` }}
          />
        </div>

        <div className="flex flex-1 flex-col p-6 pt-4">
          <h3 className="font-display text-lg uppercase leading-[1.05] tracking-tight text-foreground">
            {name}
          </h3>
          {tagline && (
            <p className="mt-2 text-sm leading-relaxed text-muted">{tagline}</p>
          )}

          <div className="mt-auto flex items-center justify-between gap-3 pt-5">
            {price && (
              <span className="font-display text-base tracking-tight text-foreground">
                {price}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-muted transition-colors duration-300 group-hover:text-energy">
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
