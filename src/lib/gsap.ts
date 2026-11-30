"use client";

/**
 * One place where GSAP is set up, so nothing else in the app has to think
 * about registration order, plugin availability or the smooth-scroll bridge.
 *
 * Two things make this file necessary rather than calling gsap directly in
 * each component:
 *
 * 1. ScrollTrigger must be registered exactly once, before any trigger is
 *    created. Registering inside components races with render order.
 *
 * 2. Lenis moves the page with a transform rather than the native scroll
 *    position. ScrollTrigger reads window.scrollY, so without the proxy
 *    below every trigger fires at the wrong moment — usually looking like
 *    "the animation plays too early" or "pinning jumps".
 *
 * Plugins deliberately NOT used: SplitText and ScrollSmoother. Those are
 * GSAP Club (paid) and this project has no licence, so character splitting
 * is done by hand where a headline needs it and smooth scrolling stays with
 * Lenis, which is already a dependency.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

/** Register plugins once. Safe to call from anywhere, any number of times. */
export function registerGsap() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);

  // ScrollTrigger re-measures on every resize by default, which on mobile
  // fires whenever the URL bar shows or hides and causes visible jumps.
  ScrollTrigger.config({ ignoreMobileResize: true });

  registered = true;
}

/**
 * The house motion language. Every animation in the app pulls its duration
 * and easing from here so the whole site moves with one hand.
 *
 * Durations follow the 150-300ms guidance for interface feedback and stretch
 * to 400-600ms for content arriving on scroll, where a longer curve reads as
 * deliberate rather than sluggish.
 */
export const MOTION = {
  /** Interface feedback: hovers, toggles, button presses. */
  fast: 0.22,
  /** Content entering on scroll. */
  enter: 0.55,
  /** Large staged pieces: hero art, pinned scenes. */
  slow: 0.9,
  /** Per-item delay in a staggered group. Kept small; long lists feel laggy. */
  stagger: 0.07,
  /** Per-character delay for a split headline. */
  staggerChar: 0.018,
  ease: "power2.out",
  easeOut: "expo.out",
  easeBack: "back.out(1.4)",
} as const;

/** True when the visitor asked the system for less motion. */
export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The slice of the Lenis instance this bridge touches.
 *
 * Typed structurally rather than importing Lenis's own type: lenis/react
 * hands its instance back through a ref whose exported type has moved
 * between minor versions, and pinning to it has broken on upgrade before.
 */
export interface LenisLike {
  raf: (time: number) => void;
  scrollTo: (target: number, opts?: Record<string, unknown>) => void;
  // Narrowed to the one event this bridge listens for. Lenis types `on` as
  // an overload set keyed on literal event names, so a widened
  // `(event: string, ...)` signature is not assignable from it.
  on: (event: "scroll", cb: () => void) => void;
  off?: (event: "scroll", cb: () => void) => void;
}

/**
 * Teach ScrollTrigger to read scroll position from Lenis instead of the
 * window, and to advance Lenis from GSAP's ticker so the two share one
 * requestAnimationFrame loop rather than fighting over frames.
 *
 * Returns a teardown function.
 */
export function bridgeLenis(lenis: LenisLike) {
  registerGsap();

  const onScroll = () => ScrollTrigger.update();
  lenis.on("scroll", onScroll);

  // Deliberately NOT driving Lenis from gsap.ticker.
  //
  // The documented pairing turns Lenis's own rAF off and advances it from
  // the GSAP ticker so both share one frame loop. Tried that here and the
  // page could not scroll at all: Lenis set its `lenis-scrolling` class and
  // then sat at scrollY 0 forever, because if the bridge does not run for
  // any reason — the ref not being populated yet, an early return, a
  // double-invoked effect in development — nothing is left to step it and
  // scrolling is simply dead.
  //
  // Lenis keeps its own rAF instead. The cost is a second loop; the benefit
  // is that GSAP wiring can fail without taking the page's scrolling with
  // it, which is the right trade for a presentation site.

  ScrollTrigger.scrollerProxy(document.documentElement, {
    scrollTop(value) {
      if (value !== undefined) lenis.scrollTo(value, { immediate: true });
      return window.scrollY;
    },
    getBoundingClientRect() {
      return {
        top: 0,
        left: 0,
        width: window.innerWidth,
        height: window.innerHeight,
      };
    },
  });

  ScrollTrigger.refresh();

  // Teardown only drops this listener. It must not call
  // ScrollTrigger.killAll(): in development React invokes effects twice
  // (mount, cleanup, mount), and killAll on that cleanup destroys the
  // triggers every other component registered in between, which left whole
  // sections stuck invisible.
  return () => {
    lenis.off?.("scroll", onScroll);
  };
}

/**
 * Refresh every trigger once the page has settled.
 *
 * Trigger start/end positions are measured in pixels at creation time. Web
 * fonts swapping in and images decoding both change element heights after
 * that, which silently shifts every trigger below them. Calling this once
 * after load re-measures them.
 */
export function refreshAfterLoad() {
  if (typeof window === "undefined") return;
  const refresh = () => ScrollTrigger.refresh();

  if (document.readyState === "complete") {
    requestAnimationFrame(refresh);
  } else {
    window.addEventListener("load", refresh, { once: true });
  }

  document.fonts?.ready.then(refresh).catch(() => {});
}

export { gsap, ScrollTrigger };
