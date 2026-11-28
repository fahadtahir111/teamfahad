"use client";

/**
 * React access to the resolved quality settings.
 *
 * Resolution happens on mount only — never during render and never on the
 * server — so the first paint is identical for every client and hydration
 * cannot mismatch. Until it resolves, `settings` is null and the Stage
 * renders nothing, which is also the correct no-WebGL behaviour.
 */

import { useEffect, useRef, useState } from "react";
import {
  FrameRateMonitor,
  nextTierDown,
  resolveQuality,
  settingsForTier,
  targetFpsForTier,
} from "./quality";
import type { QualitySettings } from "./types";

export function useQuality(): QualitySettings | null {
  const [settings, setSettings] = useState<QualitySettings | null>(null);
  const monitorRef = useRef<FrameRateMonitor | null>(null);

  // Resolve once, after mount. Deferred to the next frame rather than set
  // synchronously in the effect body: a synchronous setState here triggers a
  // cascading render, and resolving during render instead would make the
  // client's first paint disagree with the server HTML (which always has no
  // canvas), causing a hydration mismatch.
  useEffect(() => {
    const id = requestAnimationFrame(() => setSettings(resolveQuality()));
    return () => cancelAnimationFrame(id);
  }, []);

  // Re-resolve when the user flips the reduced-motion preference.
  useEffect(() => {
    if (typeof window === "undefined") return;
    let query: MediaQueryList;
    try {
      query = window.matchMedia("(prefers-reduced-motion: reduce)");
    } catch {
      return;
    }
    const onChange = () => setSettings(resolveQuality());
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // Downgrade a tier if the frame rate cannot hold. One step at a time.
  useEffect(() => {
    monitorRef.current?.stop();
    monitorRef.current = null;

    if (!settings || settings.mode !== "full") return;

    const monitor = new FrameRateMonitor(
      targetFpsForTier(settings.tier),
      () => {
        const lower = nextTierDown(settings.tier);
        if (!lower) return;
        setSettings(
          settingsForTier(lower, lower === "low" ? "reduced" : settings.mode),
        );
      },
    );
    monitor.start();
    monitorRef.current = monitor;

    return () => {
      monitor.stop();
      monitorRef.current = null;
    };
  }, [settings]);

  return settings;
}
