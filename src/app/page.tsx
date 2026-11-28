"use client";

/**
 * Homepage - "The Cold Open".
 *
 * The 3D choreography lives in components/r3f/scenes/HomeScene and is mounted
 * by the global Stage; this file is the DOM layer that sits on top of it.
 *
 * Two rules hold this page together:
 *   1. The copy stays in the DOM. It is readable with WebGL off, it is what
 *      search engines index, and it never lives only inside the canvas.
 *   2. Sections are transparent so the scene shows through, and each one is
 *      sized in viewport heights to line up with a beat of the scroll
 *      choreography in HomeScene.
 */

import Link from "next/link";
import { Zap } from "lucide-react";
import { motion } from "framer-motion";
import { ScrollDriver } from "@/components/ScrollDriver";
import { FeaturesShowcase } from "@/components/FeaturesShowcase";
import { useSettings } from "@/context/SettingsContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Scroll beats, matching the marks in HomeScene. */
const PAGES = 5;

export default function Home() {
  const { getSetting } = useSettings();
  const reducedMotion = useReducedMotion();

  const fade = reducedMotion
    ? {}
    : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 } };

  return (
    <div className="relative">
      <ScrollDriver pages={PAGES} />

      {/* Beat 1 - the cooler emerges from the dark. */}
      <section className="relative flex h-screen flex-col items-center justify-center px-6 text-center">
        <motion.p
          {...fade}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="eyebrow mb-6"
        >
          {getSetting("BRAND_NAME", "BUBBLOE")}
        </motion.p>
        <motion.h1
          {...fade}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="max-w-4xl text-balance font-display text-4xl uppercase leading-[0.92] tracking-tight text-foreground md:text-6xl lg:text-7xl"
        >
          {getSetting("HERO_TITLE", "MAXIMUM ENERGY")}
        </motion.h1>
        <motion.p
          {...fade}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-6 max-w-md text-sm leading-relaxed text-muted md:text-base"
        >
          {getSetting(
            "HERO_SUBTITLE",
            "Premium energy drinks. Zero sugar, natural ingredients, explosive flavors.",
          )}
        </motion.p>

        <motion.span
          aria-hidden="true"
          animate={reducedMotion ? undefined : { y: [0, 9, 0] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
          className="eyebrow absolute bottom-10"
        >
          Scroll
        </motion.span>
      </section>

      {/* Beat 2 - doors open. Deliberately sparse: the scene is the subject. */}
      <section className="relative flex h-screen items-end justify-center pb-24">
        <motion.p
          {...fade}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7 }}
          className="eyebrow"
        >
          Open the cooler
        </motion.p>
      </section>

      {/* Beat 3 - inside. */}
      <section className="relative flex h-screen items-center justify-start px-6 md:px-16">
        <motion.div
          {...fade}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8 }}
          className="max-w-sm"
        >
          <h2 className="font-display text-3xl uppercase leading-[0.95] tracking-tight text-foreground md:text-5xl">
            Four ways
            <br />
            to wake up
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-muted">
            Pick a can. The room changes with it.
          </p>
        </motion.div>
      </section>

      {/* Beat 4 - the cans are out. Room left clear for them. */}
      <section className="relative h-screen" aria-hidden="true" />

      {/* Beat 5 - land, then hand over to flat content. */}
      <section className="relative flex h-screen flex-col items-center justify-center px-6 text-center">
        <motion.h2
          {...fade}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl text-balance font-display text-3xl uppercase leading-[0.92] tracking-tight text-foreground md:text-5xl lg:text-6xl"
        >
          {getSetting("ABOUT_TITLE", "READY TO POWER UP?")}
        </motion.h2>
        <motion.p
          {...fade}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mt-6 max-w-xl text-sm leading-relaxed text-muted md:text-base"
        >
          {getSetting(
            "BRAND_MANIFESTO",
            "Engineered for peak performance and explosive flavors.",
          )}
        </motion.p>
        <motion.div
          {...fade}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mt-10"
        >
          <Link
            href="/shop"
            className="btn-energy group inline-flex items-center justify-center gap-3 whitespace-nowrap px-10 py-5 text-base md:px-12 md:py-6 md:text-lg"
          >
            <span>{getSetting("HERO_CTA_TEXT", "SHOP ENERGY DRINKS")}</span>
            <Zap className="h-5 w-5 shrink-0 fill-current transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
      </section>

      {/* Past the choreography the page returns to ordinary flat sections, so
          the scroll journey stays short - the brief warns against endless
          scroll - and the content below is reachable without finishing it. */}
      <div className="relative bg-background">
        <FeaturesShowcase />
      </div>
    </div>
  );
}
