"use client";

/**
 * Scroll progress, held outside React.
 *
 * The R3F scene needs the page scroll position every frame. Putting that in
 * React state would re-render the tree 60 times a second, and React context
 * does not cross the <Canvas> boundary reliably. A plain mutable module value
 * written by the DOM and read inside useFrame costs nothing and sidesteps both
 * problems.
 */

const state = { progress: 0, viewportHeight: 1 };

/** 0 at the top of the page, 1 when the driver element has fully scrolled. */
export function setScrollProgress(value: number): void {
  state.progress = Math.min(1, Math.max(0, value));
}

export function getScrollProgress(): number {
  return state.progress;
}

export function setViewportHeight(px: number): void {
  state.viewportHeight = Math.max(1, px);
}

export function getViewportHeight(): number {
  return state.viewportHeight;
}
