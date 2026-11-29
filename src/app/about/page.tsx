"use client";

/**
 * About.
 *
 * Editorial, type-led page. Replaces 374 lines whose decoration was mostly
 * blurred colour blobs, rotating conic borders and eight particle divs whose
 * positions came from Math.random() during render.
 */

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Droplets, Factory, Leaf, Sparkles } from "lucide-react";
import { Backdrop } from "@/components/ui/Backdrop";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  BRAND_LINE,
  BRAND_SUB,
  DIFFERENCE,
  FLAVOURS,
  GYM_BENEFITS,
  SPORTS_BENEFITS,
  STRAPLINE,
} from "@/lib/flavours";
import { useSettings } from "@/context/SettingsContext";

const PRINCIPLES = [
  {
    icon: Droplets,
    title: "Flavour first",
    body: "A can has to be worth drinking before it is worth selling. Flavour is the brief, not the garnish.",
  },
  {
    icon: Leaf,
    title: "Nothing unnecessary",
    body: "Natural flavour, no artificial preservatives, zero sugar. Short lists are harder to make and easier to trust.",
  },
  {
    icon: Factory,
    title: "Made to a standard",
    body: "Every batch holds the same spec. Consistency is the whole promise of a drink you buy weekly.",
  },
  {
    icon: Sparkles,
    title: "Four, done properly",
    body: "We would rather make four flavours people come back for than twenty that fill a shelf.",
  },
];

export default function AboutPage() {
  const { getSetting } = useSettings();

  return (
    <div className="relative">
      <Backdrop />

      {/* Opening statement */}
      <Section width="wide" space="lg" className="pt-32 md:pt-40">
        <Reveal>
          <p className="eyebrow mb-6 flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-energy" />
            About
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="max-w-4xl text-balance font-display text-[2.4rem] uppercase leading-[0.9] tracking-tight text-foreground sm:text-5xl lg:text-7xl">
            {getSetting("ABOUT_TITLE", "Fueling human potential")}
          </h1>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-muted">
            {getSetting(
              "BRAND_MANIFESTO",
              "At BUBBLOE we believe energy is more than a drink. Our mission is clean, explosive energy that fuels your day without the crash.",
            )}
          </p>
        </Reveal>
      </Section>

      {/* The campaign sheet, shown whole */}
      <Section width="wide" space="sm">
        <Reveal>
          <figure className="overflow-hidden rounded-2xl border border-line">
            <Image
              src="/images/campaign-lineup.jpg"
              alt="BUBBLOE campaign sheet: fuel for sports, the line-up, fuel for gym, and the four flavours"
              width={1024}
              height={1536}
              sizes="(max-width: 1024px) 100vw, 1100px"
              className="h-auto w-full"
            />
            <figcaption className="border-t border-line bg-surface-1 px-6 py-5 text-center">
              <p className="font-display text-sm uppercase tracking-tight text-foreground md:text-base">
                {BRAND_LINE}
              </p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-faint">
                {BRAND_SUB}
              </p>
            </figcaption>
          </figure>
        </Reveal>
      </Section>

      {/* What the sheet claims, as text the page can actually use */}
      <Section width="wide" space="md">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="The difference"
            title="Discover the BUBBLOE difference"
            lead={STRAPLINE}
          />
        </Reveal>
        <div className="mx-auto mt-12 grid max-w-3xl gap-4 sm:grid-cols-3">
          {DIFFERENCE.map((claim, i) => (
            <Reveal key={claim} delay={i * 0.07}>
              <div className="card h-full p-6 text-center">
                <p className="font-display text-base uppercase tracking-tight text-foreground">
                  {claim}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            { title: "Fuel for sports", lead: "Energy that keeps you ahead.", items: SPORTS_BENEFITS },
            { title: "Fuel for gym", lead: "Strength. Focus. Muscle.", items: GYM_BENEFITS },
          ].map((panel, i) => (
            <Reveal key={panel.title} delay={i * 0.08}>
              <div className="card h-full p-6">
                <h3 className="font-display text-lg uppercase tracking-tight text-foreground">
                  {panel.title}
                </h3>
                <p className="mt-2 text-sm text-muted">{panel.lead}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {panel.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-line px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-muted"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* The range, as a strip of cans */}
      <Section width="wide" space="sm">
        <Reveal>
          <div className="card relative overflow-hidden px-6 py-12 md:px-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20 blur-3xl"
              style={{
                background:
                  "linear-gradient(100deg, #FFFDD0 0%, #FFDAB9 33%, #98FFED 66%, #D8B4FE 100%)",
              }}
            />
            <div className="relative grid grid-cols-2 gap-6 sm:grid-cols-4">
              {FLAVOURS.map((flavour, i) => (
                <div key={flavour.id} className="group">
                  <div className="relative aspect-square overflow-hidden rounded-2xl border border-line">
                    <Image
                      src={flavour.image}
                      alt={flavour.name}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <span className="mt-4 block text-center text-[11px] font-bold uppercase tracking-widest text-muted">
                    {flavour.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </Section>

      {/* Principles */}
      <Section width="wide" space="md">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <SectionHeading
              eyebrow="How we work"
              title={
                <>
                  Four rules we
                  <br />
                  do not bend
                </>
              }
            />
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {PRINCIPLES.map((principle, i) => (
              <Reveal key={principle.title} delay={i * 0.07}>
                <div className="card group h-full p-6">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface-2 text-energy transition-colors duration-300 group-hover:border-energy/40">
                    <principle.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-base uppercase tracking-tight text-foreground">
                    {principle.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {principle.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* Close */}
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
                Try it for yourself
              </h2>
              <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-muted md:text-base">
                Four flavours. Pick the one that sounds like your kind of day.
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
