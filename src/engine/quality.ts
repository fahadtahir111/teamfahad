/**
 * QualityManager — resolves the device tier and render mode, then downgrades
 * at runtime if the frame rate cannot hold.
 *
 * Budgets come from documentation/TECHNICAL-AUDIT.md section 7.2. They are
 * starting points to measure against, not guarantees.
 */

import type { QualitySettings, QualityTier, RenderMode } from "./types";

const PRESETS: Record<QualityTier, Omit<QualitySettings, "mode">> = {
  desktop: {
    tier: "desktop",
    dpr: [1, 2],
    particleCount: 600,
    shadows: true,
    envMapResolution: 512,
    postProcessing: true,
  },
  tablet: {
    tier: "tablet",
    dpr: [1, 1.5],
    particleCount: 300,
    shadows: true,
    envMapResolution: 256,
    postProcessing: false,
  },
  mobile: {
    tier: "mobile",
    dpr: [1, 1.5],
    particleCount: 120,
    shadows: false,
    envMapResolution: 128,
    postProcessing: false,
  },
  low: {
    tier: "low",
    dpr: [1, 1],
    particleCount: 0,
    shadows: false,
    envMapResolution: 64,
    postProcessing: false,
  },
};

/**
 * Probes for a usable WebGL context. Creates a throwaway canvas and releases
 * the context immediately so we never hold a second context open.
 */
export function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") ??
      canvas.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

/** Buckets the device from viewport width plus whatever hardware hints exist. */
export function detectTier(): QualityTier {
  if (typeof window === "undefined") return "low";

  const width = window.innerWidth;
  const cores = navigator.hardwareConcurrency ?? 4;
  // deviceMemory is Chromium-only; absence is not a signal either way.
  const memory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;

  const weakHardware = cores <= 2 || (memory !== undefined && memory <= 2);
  if (weakHardware) return "low";

  if (width < 768) return "mobile";
  if (width < 1280) return "tablet";
  return "desktop";
}

export function resolveRenderMode(
  tier: QualityTier,
  webgl: boolean,
  reducedMotion: boolean,
): RenderMode {
  if (!webgl) return "none";
  if (reducedMotion || tier === "low") return "reduced";
  return "full";
}

/** One call that produces everything the Stage needs to configure itself. */
export function resolveQuality(): QualitySettings {
  const webgl = detectWebGL();
  const reducedMotion = prefersReducedMotion();
  const tier = detectTier();
  const mode = resolveRenderMode(tier, webgl, reducedMotion);

  return { ...PRESETS[tier], mode };
}

export function settingsForTier(
  tier: QualityTier,
  mode: RenderMode,
): QualitySettings {
  return { ...PRESETS[tier], mode };
}

const DOWNGRADE: Record<QualityTier, QualityTier | null> = {
  desktop: "tablet",
  tablet: "mobile",
  mobile: "low",
  low: null,
};

export function nextTierDown(tier: QualityTier): QualityTier | null {
  return DOWNGRADE[tier];
}

/**
 * Watches frame times and reports when the device cannot hold the target.
 *
 * Deliberately conservative: it samples over a window and needs a sustained
 * shortfall before firing, so one slow frame during a scene swap does not
 * permanently downgrade a capable machine. Fires at most once per instance;
 * the caller decides what to do and may create a new monitor afterwards.
 */
export class FrameRateMonitor {
  private frames = 0;
  private windowStart = 0;
  private strikes = 0;
  private rafId: number | null = null;
  private fired = false;

  constructor(
    private readonly targetFps: number,
    private readonly onSustainedShortfall: (measuredFps: number) => void,
    /** Consecutive sub-target sample windows required before firing. */
    private readonly strikesNeeded = 3,
    /** Sample window length in ms. */
    private readonly windowMs = 1000,
  ) {}

  start(): void {
    if (typeof window === "undefined" || this.rafId !== null) return;
    this.windowStart = performance.now();
    const tick = () => {
      this.frames += 1;
      const now = performance.now();
      const elapsed = now - this.windowStart;

      if (elapsed >= this.windowMs) {
        const fps = (this.frames * 1000) / elapsed;
        // 0.8 of target: ignore minor jitter, catch real shortfalls.
        if (fps < this.targetFps * 0.8) {
          this.strikes += 1;
          if (this.strikes >= this.strikesNeeded && !this.fired) {
            this.fired = true;
            this.onSustainedShortfall(fps);
            this.stop();
            return;
          }
        } else {
          this.strikes = 0;
        }
        this.frames = 0;
        this.windowStart = now;
      }

      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  stop(): void {
    if (this.rafId !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(this.rafId);
    }
    this.rafId = null;
  }
}

export function targetFpsForTier(tier: QualityTier): number {
  return tier === "mobile" || tier === "low" ? 30 : 60;
}
