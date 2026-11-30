"use client";

/**
 * Smooth scrolling, wired to GSAP.
 *
 * Lenis on its own was enough while the page used framer-motion's
 * useScroll, which reads window.scrollY directly. GSAP's ScrollTrigger does
 * not: it has to be told where Lenis has moved the page to, and it has to
 * drive Lenis from its own ticker so the two do not each run a separate
 * requestAnimationFrame loop. bridgeLenis does both; without it every
 * trigger on the site fires at the wrong scroll position.
 */

import { useEffect, useRef } from "react";
import { ReactLenis, type LenisRef } from "lenis/react";
import { bridgeLenis, refreshAfterLoad } from "@/lib/gsap";

export function SmoothScroll({ children }: { children: React.ReactNode }) {
    const lenisRef = useRef<LenisRef>(null);

    useEffect(() => {
        const lenis = lenisRef.current?.lenis;
        if (!lenis) return;

        const teardown = bridgeLenis(lenis);
        refreshAfterLoad();
        return teardown;
    }, []);

    return (
        <ReactLenis
            root
            ref={lenisRef}
            // autoRaf stays on. See the note in bridgeLenis: handing the
            // frame loop to GSAP's ticker killed scrolling outright when the
            // bridge did not run, so Lenis keeps driving itself.
            options={{ lerp: 0.1, duration: 1.5, smoothWheel: true }}
        >
            {children}
        </ReactLenis>
    );
}
