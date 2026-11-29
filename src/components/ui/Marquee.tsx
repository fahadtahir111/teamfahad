"use client";

/**
 * Infinite scrolling band.
 *
 * Runs on a CSS keyframe rather than a rAF loop, so it keeps moving without
 * costing a frame budget and keeps going while the main thread is busy. The
 * children are rendered twice and the track translates by exactly -50%, which
 * is what makes the loop seamless.
 *
 * Freezes under prefers-reduced-motion: a permanently moving band is one of
 * the clearest triggers for motion sensitivity.
 */

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface MarqueeProps {
  children: ReactNode;
  /** Seconds for one full pass. Larger is slower. */
  duration?: number;
  reverse?: boolean;
  className?: string;
}

export function Marquee({
  children,
  duration = 32,
  reverse = false,
  className,
}: MarqueeProps) {
  return (
    <div
      className={cn("marquee group relative flex overflow-hidden", className)}
      aria-hidden="true"
    >
      <div
        className="marquee-track flex shrink-0 items-center"
        style={{
          animationDuration: `${duration}s`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        {children}
        {children}
      </div>
    </div>
  );
}

export default Marquee;
