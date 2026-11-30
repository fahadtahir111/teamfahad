"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface VideoReelProps {
  src: string;
  poster: string;
  badge?: string;
  title?: string;
  subtitle?: string;
  accentColor?: string;
  showControls?: boolean;
  allowAudio?: boolean;
  className?: string;
}

/**
 * Lazy-loaded, viewport-aware vertical/square video player.
 *
 * Plays muted while visible in the viewport, pauses when scrolled away,
 * and respects `prefers-reduced-motion` by falling back to the poster frame
 * unless the user explicitly clicks play.
 */
export function VideoReel({
  src,
  poster,
  badge,
  title,
  subtitle,
  accentColor = "#FF4A12",
  showControls = true,
  allowAudio = true,
  className = "",
}: VideoReelProps) {
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(!reduced);
  const [muted, setMuted] = useState(true);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: "120px 0px", threshold: 0.2 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (inView && !userPaused && !reduced) {
      video
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } else {
      video.pause();
      setPlaying(false);
    }
  }, [inView, userPaused, reduced]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setUserPaused(false);
      video
        .play()
        .then(() => setPlaying(true))
        .catch(() => undefined);
    } else {
      setUserPaused(true);
      video.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  return (
    <div
      ref={containerRef}
      className={`group relative overflow-hidden bg-surface-1 ${className}`}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted={muted}
        loop
        playsInline
        preload={inView ? "metadata" : "none"}
        className="h-full w-full object-cover"
      />

      {/* Subtle vignette for text/control legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A09]/90 via-transparent to-[#0B0A09]/35"
      />

      {/* Top bar: live badge + controls */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-4">
        {badge ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-foreground backdrop-blur-md">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full animate-pulse"
              style={{ background: accentColor }}
            />
            {badge}
          </span>
        ) : (
          <span />
        )}

        {showControls && (
          <div className="flex items-center gap-1.5">
            {allowAudio && (
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute video" : "Mute video"}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/55 text-foreground backdrop-blur-md transition-colors hover:border-white/35 hover:bg-black/75"
              >
                {muted ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Pause video" : "Play video"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/55 text-foreground backdrop-blur-md transition-colors hover:border-white/35 hover:bg-black/75"
            >
              {playing ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5 translate-x-[0.5px]" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Bottom caption */}
      {(title || subtitle) && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5">
          {subtitle && (
            <p
              className="text-[10px] font-bold uppercase tracking-widest"
              style={{ color: accentColor }}
            >
              {subtitle}
            </p>
          )}
          {title && (
            <h3 className="mt-1 font-display text-lg uppercase leading-tight tracking-tight text-foreground md:text-xl">
              {title}
            </h3>
          )}
        </div>
      )}
    </div>
  );
}
