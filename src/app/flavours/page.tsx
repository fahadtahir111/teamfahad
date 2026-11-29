"use client";

/**
 * Flavours.
 *
 * Pick a flavour on the left, the page re-tints around the cut-out can on
 * the right. Replaces the old version, which stacked a loading overlay, a
 * selector, a nutrition panel, an intensity meter and a comparison table
 * into 585 lines.
 *
 * NUTRITION IS DELIBERATELY NOT SHOWN.
 * The old page printed caffeine, calorie and sugar figures that live only in
 * frontend code with no verified source. Those are label claims; publishing
 * unverified ones is not something this page should do. They go back in once
 * real values are confirmed — see documentation/TECHNICAL-AUDIT.md 4.1.
 */

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, Plus } from "lucide-react";
import { Backdrop } from "@/components/ui/Backdrop";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FLAVOURS, type FlavourPresentation } from "@/lib/flavours";
import { formatPkr } from "@/lib/currency";
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import type { CatalogProduct } from "@/lib/types";

const NOTES: Record<string, { lead: string; notes: string[] }> = {
  "pure-vanilla": {
    lead: "A smooth, creamy vanilla built for the long shift rather than the quick hit.",
    notes: ["Creamy", "Smooth", "Low key"],
  },
  "peach-surge": {
    lead: "An explosive burst of juicy peach, bright from the first sip to the last.",
    notes: ["Juicy", "Bright", "Tropical"],
  },
  "minty-motion": {
    lead: "Cold and clean. Mint that sharpens everything instead of sitting heavy.",
    notes: ["Cold", "Clean", "Sharp"],
  },
  "berry-blast": {
    lead: "Wild berries, dark and saturated, straight to the front of your head.",
    notes: ["Bold", "Dark", "Fruity"],
  },
};

export default function FlavoursPage() {
  const [active, setActive] = useState<FlavourPresentation>(FLAVOURS[0]);
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();
  const { getSetting } = useSettings();
  const reduced = useReducedMotion();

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

  /** The DB product behind the selected flavour, matched by slug then name. */
  const product = useMemo(
    () =>
      products.find((p) => p.slug === active.slug) ??
      products.find((p) => p.name.toUpperCase() === active.name.toUpperCase()),
    [products, active],
  );

  const copy = NOTES[active.slug];

  return (
    <div className="relative">
      <Backdrop tint={active.color} />

      <Section width="wide" space="lg" className="pt-32 md:pt-40">
        <Reveal>
          <SectionHeading
            eyebrow={getSetting("FLAVOURS_TITLE", "Flavours")}
            title={getSetting("FLAVOURS_SUBTITLE", "Four ways to wake up")}
            lead={getSetting(
              "FLAVOURS_DESC",
              "Each can is its own thing. Pick one and the page follows.",
            )}
          />
        </Reveal>

        <div className="mt-16 grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          {/* ---------------------------------------------------------- */}
          {/* Selector + copy                                             */}
          {/* ---------------------------------------------------------- */}
          <div className="order-2 lg:order-1">
            <div className="flex flex-wrap gap-2">
              {FLAVOURS.map((f) => {
                const selected = f.id === active.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setActive(f);
                      setAdded(false);
                    }}
                    aria-pressed={selected}
                    className={cn(
                      "rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all duration-300",
                      selected
                        ? "text-[#140B06]"
                        : "border-line text-muted hover:border-line-strong hover:text-foreground",
                    )}
                    style={
                      selected
                        ? { background: f.color, borderColor: f.color }
                        : undefined
                    }
                  >
                    {f.name}
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
                className="mt-10"
              >
                <h2
                  className="font-display text-3xl uppercase leading-[0.95] tracking-tight md:text-5xl"
                  style={{ color: active.color }}
                >
                  {active.name}
                </h2>
                <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
                  {copy?.lead}
                </p>

                <div className="mt-7 flex flex-wrap gap-2">
                  {copy?.notes.map((note) => (
                    <span
                      key={note}
                      className="rounded-full border border-line px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-muted"
                    >
                      {note}
                    </span>
                  ))}
                </div>

                <div className="mt-10 flex flex-wrap items-center gap-4">
                  {product ? (
                    <>
                      <span className="font-display text-2xl tracking-tight text-foreground">
                        {formatPkr(product.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          addToCart({
                            id: product.id,
                            name: product.name,
                            price: product.price,
                            image: active.image,
                            color: product.color ?? active.color,
                          });
                          setAdded(true);
                          window.setTimeout(() => setAdded(false), 1800);
                        }}
                        className="btn-energy inline-flex items-center gap-2 whitespace-nowrap px-7 py-4 text-sm uppercase tracking-widest"
                      >
                        {added ? (
                          <>
                            <Check className="h-4 w-4" /> Added to cart
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4" /> Add to cart
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-2 text-sm text-muted">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Checking availability…
                    </span>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ---------------------------------------------------------- */}
          {/* The can                                                     */}
          {/* ---------------------------------------------------------- */}
          <div className="order-1 lg:order-2">
            <div className="relative mx-auto aspect-square w-full max-w-lg">
              <motion.div
                key={`${active.id}-glow`}
                aria-hidden="true"
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 0.45 }}
                transition={{ duration: 0.6 }}
                className="absolute inset-0 blur-[90px]"
                style={{
                  background: `radial-gradient(45% 45% at 50% 45%, ${active.color}, transparent 70%)`,
                }}
              />
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={reduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduced ? undefined : { opacity: 0, y: -18, scale: 0.98 }}
                  transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                  className="relative h-full"
                >
                  <div className="relative h-full w-full overflow-hidden rounded-3xl border border-line">
                    <Image
                      src={active.image}
                      alt={`${active.name} energy drink`}
                      fill
                      sizes="(max-width: 1024px) 90vw, 45vw"
                      priority
                      className="object-cover"
                    />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
