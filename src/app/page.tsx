"use client";

/**
 * Homepage.
 *
 * Flat, fast and typographic — no 3D, no scroll hijacking. The product shots
 * are the cut-out cans from public/images/can-*.png, so they sit on the page
 * itself rather than each arriving inside its own square photograph with a
 * painted swirl background.
 *
 * Copy still reads from the DB settings, so /admin/settings keeps working.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Leaf, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Backdrop } from "@/components/ui/Backdrop";
import { FlavourCard } from "@/components/ui/FlavourCard";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FLAVOURS } from "@/lib/flavours";
import { formatPkr } from "@/lib/currency";
import { useSettings } from "@/context/SettingsContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { CatalogProduct } from "@/lib/types";

const TAGLINES: Record<string, string> = {
  "pure-vanilla": "Smooth and creamy, built for the long shift.",
  "peach-surge": "An explosive burst of juicy peach.",
  "minty-motion": "Cold, clean and sharp from the first sip.",
  "berry-blast": "Wild berries, straight to the front of your head.",
};

const PILLARS = [
  { icon: Zap, title: "Maximum energy", body: "Engineered for peak performance when it counts." },
  { icon: Leaf, title: "Natural flavors", body: "Real flavour, no artificial preservatives." },
  { icon: ShieldCheck, title: "Zero sugar", body: "Clean energy, without the crash afterwards." },
  { icon: Sparkles, title: "Four distinct worlds", body: "Vanilla, peach, mint and berry. Pick your lane." },
];

export default function Home() {
  const { getSetting } = useSettings();
  const reduced = useReducedMotion();
  const [products, setProducts] = useState<CatalogProduct[]>([]);

  // Real catalogue prices rather than figures copied from the seed. The seed
  // still says 3.99 while the live catalogue holds 199 PKR, so anything
  // hardcoded here would be wrong the moment the admin changes a price.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/products", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        if (!cancelled) setProducts(Array.isArray(d) ? d : []);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const priceFor = (slug: string) => {
    const match =
      products.find((p) => p.slug === slug) ??
      products.find(
        (p) =>
          p.name.toUpperCase() ===
          (FLAVOURS.find((f) => f.slug === slug)?.name ?? "").toUpperCase(),
      );
    return match ? formatPkr(match.price) : undefined;
  };

  return (
    <div className="relative">
      <Backdrop />

      {/* ------------------------------------------------------------- */}
      {/* Hero                                                           */}
      {/* ------------------------------------------------------------- */}
      <Section width="wide" space="lg" className="pt-32 md:pt-40">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <div>
            <Reveal>
              <p className="eyebrow mb-6 flex items-center gap-3">
                <span aria-hidden="true" className="h-px w-8 bg-energy" />
                {getSetting("BRAND_NAME", "BUBBLOE")}
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="text-balance font-display text-[2.6rem] uppercase leading-[0.9] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                {getSetting("HERO_TITLE", "MAXIMUM ENERGY")}
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
                {getSetting(
                  "HERO_SUBTITLE",
                  "Premium energy drinks for those who never stop. Zero sugar, natural ingredients, explosive flavors.",
                )}
              </p>
            </Reveal>

            <Reveal delay={0.24}>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link
                  href="/shop"
                  className="btn-energy group inline-flex items-center justify-center gap-3 whitespace-nowrap px-9 py-4 text-sm md:px-10 md:py-5 md:text-base"
                >
                  <span>{getSetting("HERO_CTA_TEXT", "SHOP ENERGY DRINKS")}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/flavours"
                  className="btn-ghost inline-flex items-center justify-center gap-2 whitespace-nowrap px-7 py-4 text-sm font-bold uppercase tracking-widest md:py-5"
                >
                  Explore flavours
                </Link>
              </div>
            </Reveal>
          </div>

          {/* Hero can. Because the background is cut away it can overlap the
              type and bleed off the grid without a photo edge giving it away. */}
          <Reveal direction="none" delay={0.1}>
            <div className="relative mx-auto flex h-[22rem] max-w-md items-center justify-center sm:h-[28rem] lg:h-[34rem]">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-40 blur-[90px]"
                style={{ background: "radial-gradient(45% 45% at 50% 45%, #FF4A12, transparent 70%)" }}
              />
              <motion.div
                animate={reduced ? undefined : { y: [0, -16, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                className="relative h-full"
              >
                <Image
                  src="/images/can-peach-surge.png"
                  alt="BUBBLOE Peach Surge"
                  width={336}
                  height={746}
                  priority
                  className="h-full w-auto object-contain drop-shadow-[0_40px_60px_rgba(0,0,0,0.6)]"
                />
              </motion.div>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* ------------------------------------------------------------- */}
      {/* Range                                                          */}
      {/* ------------------------------------------------------------- */}
      <Section width="wide" space="md">
        <Reveal>
          <SectionHeading
            eyebrow="The range"
            title="Four flavours, one standard"
            lead="Every can is zero sugar and built on natural flavour. The only question is which one you reach for."
          />
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FLAVOURS.map((flavour, i) => (
            <Reveal key={flavour.id} delay={i * 0.08}>
              <FlavourCard
                name={flavour.name}
                slug={flavour.slug}
                color={flavour.color}
                tagline={TAGLINES[flavour.slug]}
                price={priceFor(flavour.slug)}
              />
            </Reveal>
          ))}
        </div>
      </Section>

      {/* ------------------------------------------------------------- */}
      {/* Pillars                                                        */}
      {/* ------------------------------------------------------------- */}
      <Section width="wide" space="md">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <SectionHeading
              eyebrow="Why BUBBLOE"
              title={
                <>
                  Built to be
                  <br />
                  drunk daily
                </>
              }
            />
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {PILLARS.map((pillar, i) => (
              <Reveal key={pillar.title} delay={i * 0.07}>
                <div className="card group h-full p-6">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface-2 text-energy transition-colors duration-300 group-hover:border-energy/40">
                    <pillar.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-base uppercase tracking-tight text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{pillar.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* ------------------------------------------------------------- */}
      {/* Closing CTA                                                    */}
      {/* ------------------------------------------------------------- */}
      <Section width="default" space="lg">
        <Reveal>
          <div className="card relative overflow-hidden px-7 py-16 text-center md:px-14 md:py-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 opacity-25 blur-3xl"
              style={{ background: "radial-gradient(50% 50% at 50% 80%, #FF4A12, transparent 70%)" }}
            />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-balance font-display text-3xl uppercase leading-[0.95] tracking-tight text-foreground md:text-5xl">
                {getSetting("ABOUT_TITLE", "READY TO POWER UP?")}
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted md:text-base">
                {getSetting(
                  "BRAND_MANIFESTO",
                  "Engineered for peak performance and explosive flavors.",
                )}
              </p>
              <Link
                href="/shop"
                className="btn-energy group mt-10 inline-flex items-center justify-center gap-3 whitespace-nowrap px-10 py-5 text-base"
              >
                <span>Shop the range</span>
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </Reveal>
      </Section>
    </div>
  );
}
