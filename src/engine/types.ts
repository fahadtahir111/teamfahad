/**
 * Shared engine types.
 *
 * Boundary rule (documentation/TECHNICAL-AUDIT.md section 6):
 * nothing in src/engine or src/components/r3f may import from src/services
 * or mutate cart/order state. 3D is presentation only.
 */

/** Device capability bucket, resolved at boot and on viewport change. */
export type QualityTier = "desktop" | "tablet" | "mobile" | "low";

/**
 * How much the stage is allowed to render.
 * - full: scenes active, scroll-driven camera, particles
 * - reduced: one static composed frame, no motion (prefers-reduced-motion or low tier)
 * - none: nothing rendered; the DOM carries the page (WebGL unavailable)
 */
export type RenderMode = "full" | "reduced" | "none";

export interface QualitySettings {
  tier: QualityTier;
  mode: RenderMode;
  /** [min, max] device pixel ratio handed to the renderer. */
  dpr: [number, number];
  particleCount: number;
  shadows: boolean;
  /** Target environment map edge length. */
  envMapResolution: number;
  /** Whether expensive post-processing may run. */
  postProcessing: boolean;
}

/**
 * Props every scene receives from the Stage.
 *
 * Declared here rather than in a scene file so the scene registry can type
 * its lazy imports without importing a component (which would create a cycle:
 * scenes.ts -> scene -> scenes.ts).
 */
export interface SceneProps {
  quality: QualitySettings;
}

export interface AssetProgress {
  loaded: number;
  total: number;
  /** 0..1; 1 when nothing is queued. */
  ratio: number;
  active: boolean;
}
