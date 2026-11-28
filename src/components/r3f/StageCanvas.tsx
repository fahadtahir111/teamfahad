"use client";

/**
 * StageCanvas — the actual <Canvas> and the only module that imports R3F.
 *
 * Split out from Stage.tsx on purpose. Stage is mounted eagerly in the root
 * layout, so anything Stage imports directly would land in the shared layout
 * chunk and ship on EVERY route, including /checkout and the admin pages.
 * Stage therefore pulls this file in through next/dynamic, which keeps
 * three.js, @react-three/fiber and @react-three/drei out of the critical path
 * and off routes that register no scene.
 *
 * See documentation/TECHNICAL-AUDIT.md section 7.3: "Nothing 3D on the
 * critical path."
 */

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { DEFAULT_CAMERA, type SceneDescriptor } from "@/engine/scenes";
import type { QualitySettings } from "@/engine/types";

export interface StageCanvasProps {
  quality: QualitySettings;
  scene: SceneDescriptor;
}

export function StageCanvas({ quality, scene }: StageCanvasProps) {
  const camera = scene.camera ?? DEFAULT_CAMERA;
  const reduced = quality.mode === "reduced";

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        // Negative z keeps the canvas above the <html> background but below
        // every DOM node. globals.css leaves <body> transparent for this.
        zIndex: -1,
        pointerEvents: scene.interactive && !reduced ? "auto" : "none",
      }}
    >
      <Canvas
        dpr={quality.dpr}
        shadows={quality.shadows}
        // "demand" under reduced motion renders one frame, then idles: no rAF
        // loop runs at all.
        frameloop={reduced ? "demand" : "always"}
        camera={{ position: camera.position, fov: camera.fov }}
        gl={{ antialias: quality.tier === "desktop", alpha: true }}
      >
        <Suspense fallback={null}>
          <scene.Component quality={quality} />
        </Suspense>
      </Canvas>
    </div>
  );
}

export default StageCanvas;
