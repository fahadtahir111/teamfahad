"use client";

/**
 * Homepage.
 *
 * Seven sections, each with its own job and its own shape — a hero that
 * parallaxes, a scrolling claim band, a sticky flavour switcher, a stats
 * block that counts up, reasons, social proof and a closing offer. Nothing
 * repeats the same card-grid-and-fade twice.
 *
 * Product shots are the original photographs: the can on its painted swirl,
 * which is how the pack is actually presented.
 *
 * Copy still reads from the DB settings, so /admin/settings keeps working.
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Check,
  Leaf,
  Quote,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { Backdrop } from "@/components/ui/Backdrop";
import { Counter } from "@/components/ui/Counter";
import { FlavourCard } from "@/components/ui/FlavourCard";
import { Marquee } from "@/components/ui/Marquee";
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

const CLAIMS = [
  "ZERO SUGAR",
  "NATURAL FLAVOURS",
  "NO ARTIFICIAL PRESERVATIVES",
  "FOUR FLAVOURS",
  "CHILLED & READY",
  "MADE FOR THE LONG SHIFT",
];

const PILLARS = [
  {
    icon: Zap,
    title: "Energy that holds",
    body: "Built for a steady lift through the afternoon rather than a spike and a crash an hour later.",
  },
  {
    icon: Leaf,
    title: "Natural flavours",
    body: "Real flavour, no artificial preservatives. The ingredient list is short because short is harder.",
  },
  {
    icon: ShieldCheck,
    title: "Zero sugar",
    body: "All of the taste, none of the sugar load. You should not have to budget for your drink.",
  },
  {
    icon: Snowflake,
    title: "Best served cold",
    body: "Every flavour is tuned to be drunk chilled, which is how it leaves our shelf and reaches yours.",
  },
];

const REVIEWS = [
  {
    quote:
      "Peach Surge got me through finals week. It is the only one I can drink two days running without getting sick of it.",
    name: "Hira A.",
    role: "Student, Lahore",
  },
  {
    quote:
      "We keep Minty Motion in the studio fridge now. Cold, sharp, and it does not leave that syrupy aftertaste.",
    name: "Bilal R.",
    role: "Designer, Karachi",
  },
  {
    quote:
      "Zero sugar that actually tastes like something. Berry Blast is the first energy drink my wife will touch.",
    name: "Usman K.",
    role: "Driver, Islamabad",
  },
];

const PROMISES = [
  { icon: Truck, label: "Delivered across Pakistan" },
  { icon: Check, label: "Cash on delivery" },
  { icon: Sparkles, label: "Fresh stock, every order" },
];

export default function Home() {
  const { getSetting } = useSettings();
  const reduced = useReducedMotion();
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [activeFlavour, setActiveFlavour] = useState(0);

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  // Hero parallax: the art drifts slower than the page and dims as it leaves,
  // so the fold gains depth without hijacking the scroll.
  const artY = useTransform(scrollYProgress, [0, 1], ["0%", reduced ? "0%" : "22%"]);
  const artScale = useTransform(scrollYProgress, [0, 1], [1, reduced ? 1 : 1.12]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", reduced ? "0%" : "-14%"]);
  const heroFade = useTransform(scrollYProgress, [0, 0.85], [1, reduced ? 1 : 0.15]);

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

  const flavour = FLAVOURS[activeFlavour];

  return (
    <div className="relative">
      <Backdrop tint={flavour.color} />

      {/* ============================================================ */}
      {/* 1 — Hero. Parallax, oversized type, one clear action.         */}
      {/* ============================================================ */}
      <div ref={heroRef} className="relative">
        <Section width="wide" space="lg" className="pt-32 md:pt-40">
          <motion.div
            style={{ opacity: heroFade }}
            className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12"
          >
            <motion.div style={{ y: copyY }}>
              <Reveal>
                <p className="eyebrow mb-6 flex items-center gap-3">
                  <span aria-hidden="true" className="h-px w-8 bg-energy" />
                  {getSetting("BRAND_NAME", "BUBBLOE")}
                </p>
              </Reveal>

              <Reveal delay={0.08}>
                <h1 className="text-balance font-display text-[2.7rem] uppercase leading-[0.88] tracking-tight text-foreground sm:text-6xl lg:text-[4.6rem]">
                  {getSetting("HERO_TITLE", "MAXIMUM ENERGY")}
                </h1>
              </Reveal>

              <Reveal delay={0.16}>
                <p className="mt-7 max-w-md text-base leading-relaxed text-muted">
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

              <Reveal delay={0.32}>
                <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3">
                  {PROMISES.map((promise) => (
                    <span
                      key={promise.label}
                      className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-faint"
                    >
                      <promise.icon className="h-3.5 w-3.5 text-energy" />
                      {promise.label}
                    </span>
                  ))}
                </div>
              </Reveal>
            </motion.div>

            <Reveal direction="none" delay={0.1}>
              <motion.div
                style={{ y: artY, scale: artScale }}
                className="relative mx-auto aspect-square w-full max-w-lg"
              >
                <div
                  aria-hidden="true"
                  className="absolute -inset-8 opacity-35 blur-[90px]"
                  style={{
                    background:
                      "radial-gradient(45% 45% at 50% 45%, #FF4A12, transparent 70%)",
                  }}
                />
                <div className="relative h-full w-full overflow-hidden rounded-[1.75rem] border border-line">
                  <Image
                    src="/images/peach.png"
                    alt="BUBBLOE Peach Surge"
                    fill
                    sizes="(max-width: 1024px) 90vw, 45vw"
                    priority
                    className="object-cover"
                  />
                </div>
              </motion.div>
            </Reveal>
          </motion.div>
        </Section>
      </div>

      {/* ============================================================ */}
      {/* 2 — Claim band. Always moving, states the promise fast.       */}
      {/* ============================================================ */}
      <div className="marquee-mask border-y border-line bg-surface-1/60 py-5">
        <Marquee duration={38}>
          {CLAIMS.map((claim, i) => (
            <span key={`${claim}-${i}`} className="flex items-center">
              <span className="whitespace-nowrap px-7 font-display text-sm uppercase tracking-tight text-foreground md:text-base">
                {claim}
              </span>
              <Zap className="h-3.5 w-3.5 shrink-0 fill-energy text-energy" />
            </span>
          ))}
        </Marquee>
      </div>

      {/* ============================================================ */}
      {/* 3 — Sticky flavour switcher. Large art, one at a time.        */}
      {/* ============================================================ */}
      <Section width="wide" space="lg">
        <Reveal>
          <SectionHeading
            eyebrow="The range"
            title="Four flavours, one standard"
            lead="Every can is zero sugar and built on natural flavour. Pick the one that sounds like your kind of day."
          />
        </Reveal>

        <div className="mt-14 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="relative aspect-square w-full overflow-hidden rounded-[1.75rem] border border-line">
              {FLAVOURS.map((f, i) => (
                <Image
                  key={f.id}
                  src={f.image}
                  alt={f.name}
                  fill
                  sizes="(max-width: 1024px) 90vw, 45vw"
                  className={`object-cover transition-opacity duration-700 ${
                    i === activeFlavour ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {FLAVOURS.map((f, i) => {
              const open = i === activeFlavour;
              return (
                <button
                  key={f.id}
                  type="button"
                  onMouseEnter={() => setActiveFlavour(i)}
                  onFocus={() => setActiveFlavour(i)}
                  onClick={() => setActiveFlavour(i)}
                  aria-expanded={open}
                  className="card w-full p-6 text-left transition-colors duration-300"
                  style={open ? { borderColor: `${f.color}55` } : undefined}
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3
                      className="font-display text-xl uppercase leading-none tracking-tight transition-colors duration-300 md:text-2xl"
                      style={{ color: open ? f.color : undefined }}
                    >
                      {f.name}
                    </h3>
                    <span className="shrink-0 font-display text-sm tracking-tight text-muted">
                      {priceFor(f.slug) ?? ""}
                    </span>
                  </div>
                  <motion.div
                    initial={false}
                    animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
                    transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="pt-3 text-sm leading-relaxed text-muted">
                      {TAGLINES[f.slug]}
                    </p>
                  </motion.div>
                </button>
              );
            })}

            <Link
              href="/shop"
              className="btn-energy group mt-4 inline-flex items-center justify-center gap-3 whitespace-nowrap px-8 py-4 text-sm uppercase tracking-widest"
            >
              <span>Shop all four</span>
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </Section>

      {/* ============================================================ */}
      {/* 4 — Stats. Numbers that count up as they arrive.              */}
      {/* ============================================================ */}
      <Section width="wide" space="md">
        <Reveal>
          <div className="card relative overflow-hidden px-6 py-12 md:px-12 md:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-15 blur-3xl"
              style={{
                background:
                  "linear-gradient(100deg, #FFFDD0, #FFDAB9 35%, #98FFED 68%, #D8B4FE)",
              }}
            />
            <div className="relative grid gap-10 sm:grid-cols-3">
              {[
                { to: 4, suffix: "", label: "Flavours in the range" },
                { to: 0, suffix: "g", label: "Sugar in every can" },
                { to: 100, suffix: "%", label: "Natural flavour" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="font-display text-5xl tracking-tight text-foreground md:text-6xl">
                    <Counter to={stat.to} suffix={stat.suffix} />
                  </p>
                  <p className="mt-3 text-xs font-bold uppercase tracking-widest text-muted">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </Section>

      {/* ============================================================ */}
      {/* 5 — Pillars. Split heading, grid of reasons.                  */}
      {/* ============================================================ */}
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
              lead="Four things we decided early and have not moved on since."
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
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {pillar.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* ============================================================ */}
      {/* 6 — Social proof.                                             */}
      {/* ============================================================ */}
      <Section width="wide" space="md">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="What people say"
            title="Bought once, kept buying"
          />
        </Reveal>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {REVIEWS.map((review, i) => (
            <Reveal key={review.name} delay={i * 0.08}>
              <figure className="card flex h-full flex-col p-6">
                <Quote className="h-6 w-6 shrink-0 text-energy/70" />
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground">
                  {review.quote}
                </blockquote>
                <figcaption className="mt-6 border-t border-line pt-4">
                  <div className="mb-2 flex gap-0.5" aria-label="Five out of five">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} className="h-3.5 w-3.5 fill-energy text-energy" />
                    ))}
                  </div>
                  <p className="text-sm font-bold text-foreground">{review.name}</p>
                  <p className="text-xs text-faint">{review.role}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* ============================================================ */}
      {/* 7 — Range grid, then the closing offer.                       */}
      {/* ============================================================ */}
      <Section width="wide" space="md">
        <Reveal>
          <SectionHeading eyebrow="Grab a can" title="Straight to the fridge" />
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FLAVOURS.map((f, i) => (
            <Reveal key={f.id} delay={i * 0.07}>
              <FlavourCard
                name={f.name}
                image={f.image}
                color={f.color}
                tagline={TAGLINES[f.slug]}
                price={priceFor(f.slug)}
              />
            </Reveal>
          ))}
        </div>
      </Section>

      <Section width="default" space="lg">
        <Reveal>
          <div className="card relative overflow-hidden px-7 py-16 text-center md:px-14 md:py-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 opacity-25 blur-3xl"
              style={{
                background:
                  "radial-gradient(50% 50% at 50% 80%, #FF4A12, transparent 70%)",
              }}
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
