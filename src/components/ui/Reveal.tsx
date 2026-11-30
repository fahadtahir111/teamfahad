"use client";

/**
 * Scroll-reveal wrapper.
 *
 * One primitive for the whole site, so every section enters the same way
 * instead of each page inventing its own timing — that inconsistency was a
 * large part of why the old pages felt unrelated.
 *
 * Now driven by GSAP ScrollTrigger rather than framer-motion's whileInView.
 * The public props are unchanged, so all 108 existing call sites keep
 * working; what changed underneath:
 *
 * - framer's viewport observer and GSAP's triggers measure scroll from two
 *   different sources once Lenis is bridged to ScrollTrigger, so reveals
 *   fired at a different moment from everything else on the page. One
 *   system now owns scroll.
 * - toggleActions "play none none reverse" lets a section fade back out
 *   when scrolled past upward, instead of framer's once:true which left it
 *   stuck on. Scrolling back up now looks the same as scrolling down did.
 *
 * Honours reduced motion by rendering the content already in place, with no
 * trigger created at all.
 */

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, MOTION, prefersReducedMotion, registerGsap } from "@/lib/gsap";

export type RevealDirection = "up" | "down" | "left" | "right" | "none";

export interface RevealProps {
  children: ReactNode;
  /** Seconds to wait before starting. Use to stagger siblings. */
  delay?: number;
  direction?: RevealDirection;
  /** Travel distance in px. */
  distance?: number;
  className?: string;
  /**
   * Stagger the element's direct children instead of moving it as one
   * block. Use on a grid or a list; leave off for a single card.
   */
  stagger?: boolean;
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
  stagger = false,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      // Read the preference here rather than through the React hook: the
      // hook resolves false on the first client render and flips on an
      // effect, which would build the trigger before flipping and leave a
      // reduced-motion visitor with an animation anyway.
      if (prefersReducedMotion()) return;

      registerGsap();
      const offset = OFFSETS[direction];
      const targets = stagger ? Array.from(el.children) : el;
      if (stagger && el.children.length === 0) return;

      gsap.from(targets, {
        opacity: 0,
        x: offset.x * distance,
        y: offset.y * distance,
        duration: MOTION.enter,
        delay,
        ease: MOTION.ease,
        stagger: stagger ? MOTION.stagger : 0,
        scrollTrigger: {
          trigger: el,
          // 85% keeps the move inside the viewport: the element is already
          // on screen when it starts, so nothing animates out of sight.
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: ref, dependencies: [delay, direction, distance, stagger] },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export default Reveal;
