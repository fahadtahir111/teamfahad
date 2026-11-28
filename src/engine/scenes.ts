"use client";

/**
 * SceneManager registry — maps a route to the scene the Stage should mount.
 *
 * Scenes are lazily imported so none of their code, and none of three.js's
 * scene graph for them, is on the critical path. A route with no entry gets
 * no scene and the Canvas renders empty, which is the correct default: pages
 * opt in to 3D rather than inheriting it.
 *
 * Admin is deliberately absent (DEC-02) and must stay absent.
 */

import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import type { SceneProps } from "./types";

export interface SceneDescriptor {
  Component: LazyExoticComponent<ComponentType<SceneProps>>;
  /**
   * Whether the Canvas accepts pointer events for this route. Default false:
   * the Stage sits behind the DOM and must not swallow clicks meant for
   * buttons, links or the checkout form.
   */
  interactive?: boolean;
  camera?: {
    position: [number, number, number];
    fov: number;
  };
}

const homeScene: SceneDescriptor = {
  Component: lazy(() => import("@/components/r3f/scenes/HomeScene")),
  interactive: true,
  camera: { position: [0, 0.55, 6.4], fov: 42 },
};

const flavoursScene: SceneDescriptor = {
  Component: lazy(() => import("@/components/r3f/scenes/FlavourWorldScene")),
  interactive: true,
  camera: { position: [0, 0, 7], fov: 45 },
};

/** Exact-match route table. Keys are pathnames. */
const ROUTE_SCENES: Record<string, SceneDescriptor> = {
  "/": homeScene,
  "/flavours": flavoursScene,
};

/** Routes that must never mount a scene, whatever else matches. */
const EXCLUDED_PREFIXES = ["/admin", "/checkout", "/login", "/signup"];

export function sceneForRoute(pathname: string): SceneDescriptor | null {
  if (EXCLUDED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }
  return ROUTE_SCENES[pathname] ?? null;
}

export const DEFAULT_CAMERA = {
  position: [0, 0, 7] as [number, number, number],
  fov: 45,
};
