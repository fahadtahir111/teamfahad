"use client";

/**
 * Shop.
 *
 * Real products from /api/products, rendered as cut-out cans on the page
 * rather than square photographs. The old page also carried a dead
 * module-level `products` array that was shadowed by a useState of the same
 * name; that is gone.
 */

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Check, Loader2, Plus } from "lucide-react";
import { Backdrop } from "@/components/ui/Backdrop";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { flavourBySlug, FLAVOURS } from "@/lib/flavours";
import { formatPkr } from "@/lib/currency";
import { useCart } from "@/context/CartContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { CatalogProduct } from "@/lib/types";

/**
 * Matches an API product to its cut-out image.
 *
 * Prefers the slug and falls back to the name, because the seed sets a slug
 * but products added later through the admin may not have one.
 */
function cutoutSlug(product: CatalogProduct): string | null {
  if (product.slug && flavourBySlug(product.slug)) return product.slug;
  const byName = FLAVOURS.find(
    (f) => f.name.toUpperCase() === product.name.toUpperCase(),
  );
  return byName?.slug ?? null;
}

export default function ShopPage() {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [added, setAdded] = useState<string | null>(null);
  const { addToCart } = useCart();
  const reduced = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    fetch("/api/products", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch products");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setProducts(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const cards = useMemo(
    () => products.map((p) => ({ product: p, slug: cutoutSlug(p) })),
    [products],
  );

  return (
    <div className="relative">
      <Backdrop />

      <Section width="wide" space="lg" className="pt-32 md:pt-40">
        <Reveal>
          <SectionHeading
            eyebrow="Shop"
            title="Pick your can"
            lead="Every flavour, zero sugar, shipped across Pakistan."
          />
        </Reveal>

        {isLoading ? (
          <div className="mt-20 flex items-center justify-center gap-3 text-muted">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-sm">Loading the range…</span>
          </div>
        ) : cards.length === 0 ? (
          <p className="mt-20 text-center text-sm text-muted">
            Nothing in the shop right now. Please check back shortly.
          </p>
        ) : (
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map(({ product, slug }, i) => {
              const flavour = slug ? flavourBySlug(slug) : undefined;
              const colour = product.color ?? flavour?.color ?? "#FF4A12";
              const outOfStock = (product.inventory ?? 0) <= 0;
              const justAdded = added === product.id;

              return (
                <Reveal key={product.id} delay={i * 0.07}>
                  <article className="card group relative flex h-full flex-col overflow-hidden p-6 pb-7">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-2/3 opacity-25 blur-3xl transition-opacity duration-500 group-hover:opacity-45"
                      style={{
                        background: `radial-gradient(60% 60% at 50% 30%, ${colour}, transparent 70%)`,
                      }}
                    />

                    <div className="relative mx-auto flex h-56 w-full items-end justify-center md:h-64">
                      <motion.div
                        animate={reduced ? undefined : { y: [0, -9, 0] }}
                        transition={{
                          duration: 6,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: i * 0.4,
                        }}
                        className="relative h-full"
                      >
                        <Image
                          src={slug ? `/images/can-${slug}.png` : product.image}
                          alt={product.name}
                          width={336}
                          height={746}
                          className="h-full w-auto object-contain drop-shadow-[0_26px_40px_rgba(0,0,0,0.55)]"
                        />
                      </motion.div>
                    </div>

                    <div className="relative mt-7 flex flex-1 flex-col">
                      <h3 className="font-display text-lg uppercase leading-[1.05] tracking-tight text-foreground">
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                          {product.description}
                        </p>
                      )}

                      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                        <span className="text-sm font-bold text-foreground">
                          {formatPkr(product.price)}
                        </span>

                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => {
                            addToCart({
                              id: product.id,
                              name: product.name,
                              price: product.price,
                              image: slug ? `/images/can-${slug}.png` : product.image,
                              color: colour,
                            });
                            setAdded(product.id);
                            window.setTimeout(() => setAdded(null), 1600);
                          }}
                          className="btn-energy inline-flex items-center gap-2 whitespace-nowrap px-4 py-2.5 text-xs uppercase tracking-widest disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {justAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Added
                            </>
                          ) : outOfStock ? (
                            "Sold out"
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              Add
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </Section>
    </div>
  );
}
