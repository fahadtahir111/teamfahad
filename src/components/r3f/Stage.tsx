"use client";

/**
 * Stage — the single mount point for the application's WebGL layer.
 *
 * Mounted once in the root layout. Scenes mount and unmount inside it as the
 * route changes; there is never a second Canvas. See
 * documentation/ANIMATION-SPECIFICATIONS.md section 1.1.
 *
 * This file is deliberately LIGHT: it imports no three.js and no R3F, because
 * the root layout imports it eagerly on every route. The Canvas lives in
 * StageCanvas.tsx and arrives through next/dynamic only once a route actually
 * registers a scene.
 *
 * Invariants this component is responsible for:
 * - Nothing renders until quality has resolved on the client, so the first
 *   paint is identical for everyone and hydration cannot mismatch.
 * - Nothing renders, ever, when WebGL is unavailable (mode "none"). The DOM
 *   carries every page on its own.
 * - Routes with no registered scene — and the excluded routes in
 *   engine/scenes.ts, which include /checkout and all of /admin — get no
 *   canvas and none of its JavaScript.
 */

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { sceneForRoute } from "@/engine/scenes";
import { useQuality } from "@/engine/useQuality";

const StageCanvas = dynamic(() => import("./StageCanvas"), { ssr: false });

export function Stage() {
  const pathname = usePathname();
  const quality = useQuality();

  // Not resolved yet (first paint) — render nothing.
  if (!quality) return null;

  // No WebGL. The DOM is the whole page.
  if (quality.mode === "none") return null;

  const scene = sceneForRoute(pathname ?? "/");
  if (!scene) return null;

  return <StageCanvas quality={quality} scene={scene} />;
}

export default Stage;
