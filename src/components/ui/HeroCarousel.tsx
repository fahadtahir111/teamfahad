"use client";

/**
 * Hero carousel.
 *
 * Cycles the range: the product photo cross-dissolves while its flavour name
 * swaps behind it on a letter-by-letter stagger, and a progress ring tracks
 * the time to the next slide.
 *
 * Driven by GSAP rather than CSS transitions because several things move on
 * one shared timeline — image, label, tagline — and a timeline can be built,
 * reversed and killed as a unit. Each slide builds its own timeline inside a
 * gsap.context and reverts it on change, so nothing accumulates.
 *
 * Pauses on hover and on focus, so a slide cannot change out from under
 * someone reading or tabbing. Freezes entirely under prefers-reduced-motion,
 * leaving a static first slide with working manual controls.
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface HeroSlide {
  id: string;
  name: string;
  image: string;
  color: string;
  tagline: string;
}

export interface HeroCarouselProps {
  slides: HeroSlide[];
  /** Seconds each slide holds before advancing. */
  interval?: number;
  onSlideChange?: (index: number) => void;
}

export function HeroCarousel({
  slides,
  interval = 5,
  onSlideChange,
}: HeroCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);

  const go = useCallback(
    (next: number) => {
      const wrapped = (next + slides.length) % slides.length;
      setIndex(wrapped);
      onSlideChange?.(wrapped);
    },
    [slides.length, onSlideChange],
  );

  // Slide transition. useLayoutEffect so the incoming frame is in its start
  // state before the browser paints; otherwise the new image flashes at full
  // opacity for a frame before GSAP takes over.
  useLayoutEffect(() => {
    if (reduced) return;
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        "[data-hero-art].is-active",
        { opacity: 0, scale: 1.08 },
        { opacity: 1, scale: 1, duration: 0.9 },
        0,
      );

      // Letters rise in sequence rather than the whole word fading, which
      // gives the name weight without being slow.
      tl.fromTo(
        "[data-hero-letter]",
        { yPercent: 115, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.028 },
        0.12,
      );

      tl.fromTo(
        "[data-hero-tagline]",
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5 },
        0.3,
      );
    }, root);

    return () => ctx.revert();
  }, [index, reduced]);

  // Advance on its own timer rather than off the ring tween's onComplete.
  // Hanging the state change on the tween meant that if the tween never
  // started — no ring yet, a GSAP target miss — the carousel simply stopped.
  // The ring is decoration; the timer is the mechanism.
  useEffect(() => {
    if (reduced || paused || slides.length < 2) return;
    const id = window.setTimeout(() => go(index + 1), interval * 1000);
    return () => window.clearTimeout(id);
  }, [index, paused, interval, reduced, slides.length, go]);

  // Progress ring, kept in step with the same interval.
  useEffect(() => {
    const ring = ringRef.current;
    if (!ring || reduced) return;

    gsap.set(ring, { strokeDashoffset: 100 });
    if (paused || slides.length < 2) return;

    const tween = gsap.to(ring, {
      strokeDashoffset: 0,
      duration: interval,
      ease: "none",
    });
    return () => {
      tween.kill();
    };
  }, [index, paused, interval, reduced, slides.length]);

  const active = slides[index];

  return (
    <div
      ref={rootRef}
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="relative mx-auto aspect-square w-full max-w-lg">
        <div
          aria-hidden="true"
          className="absolute -inset-10 opacity-40 blur-[100px] transition-colors duration-700"
          style={{
            background: `radial-gradient(45% 45% at 50% 45%, ${active.color}, transparent 70%)`,
          }}
        />

        <div className="relative h-full w-full overflow-hidden rounded-[1.75rem] border border-line">
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              data-hero-art
              className={`absolute inset-0 ${i === index ? "is-active" : ""}`}
              style={{ opacity: i === index ? 1 : 0, zIndex: i === index ? 2 : 1 }}
            >
              <Image
                src={slide.image}
                alt={slide.name}
                fill
                sizes="(max-width: 1024px) 90vw, 45vw"
                priority={i === 0}
                className="object-cover"
              />
            </div>
          ))}

          {/* Name plate */}
          <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#0B0A09] via-[#0B0A09]/80 to-transparent p-6 pt-16">
            <h2
              aria-label={active.name}
              className="flex flex-wrap overflow-hidden font-display text-2xl uppercase leading-none tracking-tight md:text-3xl"
              style={{ color: active.color }}
            >
              {active.name.split("").map((char, i) => (
                <span
                  key={`${active.id}-${i}`}
                  data-hero-letter
                  aria-hidden="true"
                  className="inline-block"
                >
                  {char === " " ? " " : char}
                </span>
              ))}
            </h2>
            <p data-hero-tagline className="mt-2 text-sm leading-relaxed text-muted">
              {active.tagline}
            </p>
          </div>
        </div>

        {/* Progress ring */}
        <div className="absolute -bottom-4 -right-4 z-20">
          <svg width="52" height="52" viewBox="0 0 36 36" className="-rotate-90">
            <circle
              cx="18"
              cy="18"
              r="15.9155"
              fill="#141210"
              stroke="rgba(247,243,239,0.12)"
              strokeWidth="2"
            />
            <circle
              ref={ringRef}
              cx="18"
              cy="18"
              r="15.9155"
              fill="none"
              stroke={active.color}
              strokeWidth="2"
              strokeDasharray="100"
              strokeDashoffset="100"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Pips */}
      <div className="mt-7 flex items-center justify-center gap-2.5">
        {slides.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show ${slide.name}`}
            aria-current={i === index}
            className="h-2.5 rounded-full transition-all duration-500"
            style={{
              width: i === index ? 34 : 10,
              background: i === index ? slide.color : "rgba(247,243,239,0.18)",
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default HeroCarousel;
