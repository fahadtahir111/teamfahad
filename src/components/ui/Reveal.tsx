"use client";

/**
 * Scroll-reveal wrapper.
 *
 * One primitive for the whole site, so every section enters the same way
 * instead of each page inventing its own timing — that inconsistency was a
 * large part of why the old pages felt unrelated. Honours reduced motion by
 * rendering the content already in place.
 */

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type RevealDirection = "up" | "down" | "left" | "right" | "none";

export interface RevealProps {
  children: ReactNode;
  /** Seconds to wait before starting. Use to stagger siblings. */
  delay?: number;
  direction?: RevealDirection;
  /** Travel distance in px. */
  distance?: number;
  className?: string;
}

const OFFSETS: Record<RevealDirection, { x: number; y: number }> = {
  up: { x: 0, y: 1 },
  down: { x: 0, y: -1 },
  left: { x: 1, y: 0 },
  right: { x: -1, y: 0 },
  none: { x: 0, y: 0 },
};

export function Reveal({
  children,
  delay = 0,
  direction = "up",
  distance = 26,
  className,
}: RevealProps) {
  const reduced = useReducedMotion();
  const offset = OFFSETS[direction];

  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x: offset.x * distance, y: offset.y * distance }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, delay, ease: [0.23, 1, 0.32, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default Reveal;
