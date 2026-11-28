"use client";

/**
 * Feeds page scroll into the engine's scroll store.
 *
 * Mounted by any page that drives a 3D scene with scroll. It writes to a plain
 * module value rather than React state so the scene can read it every frame
 * without re-rendering anything.
 */

import { useEffect } from "react";
import { setScrollProgress, setViewportHeight } from "@/engine/scrollProgress";

export interface ScrollDriverProps {
  /** How many viewport heights the scene choreography spans. */
  pages?: number;
}

export function ScrollDriver({ pages = 4 }: ScrollDriverProps) {
  useEffect(() => {
    const read = () => {
      const vh = window.innerHeight;
      setViewportHeight(vh);
      const span = Math.max(1, vh * (pages - 1));
      setScrollProgress(window.scrollY / span);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [pages]);

  return null;
}

export default ScrollDriver;
