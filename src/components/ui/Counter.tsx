"use client";

/**
 * Number that counts up once it scrolls into view.
 *
 * Driven by framer-motion's animation frame loop rather than a setInterval,
 * so it stays in step with the rest of the page and stops cleanly when the
 * component unmounts mid-count.
 */

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface CounterProps {
  to: number;
  /** Seconds for the full count. */
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function Counter({
  to,
  duration = 1.6,
  prefix = "",
  suffix = "",
  className,
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setValue(to);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      // Ease out: fast at first, settles on the number rather than
      // slamming into it.
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(to * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration, reduced]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {value.toLocaleString("en-PK")}
      {suffix}
    </span>
  );
}

export default Counter;
