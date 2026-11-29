"use client";

/**
 * Cart.
 *
 * Same CartContext calls as before — updateQuantity, removeFromCart,
 * getTotalPrice, getTotalItems — on the shared design.
 *
 * Prices are already in PKR in the catalogue, so they are formatted, never
 * converted. Running them through the USD helper multiplies by 278.
 */

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Backdrop } from "@/components/ui/Backdrop";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatPkr } from "@/lib/currency";
import { useCart } from "@/context/CartContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, getTotalPrice, getTotalItems } =
    useCart();
  const reduced = useReducedMotion();

  const total = getTotalPrice();
  const count = getTotalItems();

  if (cart.length === 0) {
    return (
      <div className="relative">
        <Backdrop />
        <Section width="default" space="lg" className="pt-32 md:pt-40">
          <Reveal>
            <div className="card flex flex-col items-center px-7 py-20 text-center">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-surface-2 text-energy">
                <ShoppingBag className="h-6 w-6" />
              </span>
              <h1 className="mt-7 font-display text-3xl uppercase tracking-tight text-foreground md:text-4xl">
                Your cart is empty
              </h1>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
                Nothing in here yet. Pick a flavour and it will show up.
              </p>
              <Link
                href="/shop"
                className="btn-energy group mt-9 inline-flex items-center justify-center gap-3 whitespace-nowrap px-9 py-4 text-sm uppercase tracking-widest"
              >
                Browse the range
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </Section>
      </div>
    );
  }

  return (
    <div className="relative">
      <Backdrop />

      <Section width="wide" space="lg" className="pt-32 md:pt-40">
        <Reveal>
          <SectionHeading
            eyebrow="Cart"
            title="Your order"
            lead={`${count} ${count === 1 ? "can" : "cans"} ready to go.`}
          />
        </Reveal>

        <div className="mt-14 grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
          {/* Lines */}
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {cart.map((item) => (
                <motion.li
                  key={item.id}
                  layout={!reduced}
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, x: -24 }}
                  transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                  className="card flex items-center gap-4 p-4 sm:gap-6 sm:p-5"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line sm:h-24 sm:w-24">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-display text-base uppercase tracking-tight text-foreground">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      {formatPkr(item.price)} each
                    </p>

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label={`Fewer ${item.name}`}
                        className="btn-ghost inline-flex h-8 w-8 items-center justify-center"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-foreground">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label={`More ${item.name}`}
                        className="btn-ghost inline-flex h-8 w-8 items-center justify-center"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="ml-2 inline-flex h-8 w-8 items-center justify-center rounded-xl text-faint transition-colors duration-200 hover:text-energy"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <span className="shrink-0 font-display text-base tracking-tight text-foreground">
                    {formatPkr(item.price * item.quantity)}
                  </span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          {/* Summary */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal delay={0.1}>
              <div className="card p-6 md:p-7">
                <h2 className="font-display text-lg uppercase tracking-tight text-foreground">
                  Summary
                </h2>

                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">
                      Subtotal ({count} {count === 1 ? "item" : "items"})
                    </dt>
                    <dd className="text-foreground">{formatPkr(total)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Delivery</dt>
                    <dd className="text-muted">Calculated at checkout</dd>
                  </div>
                </dl>

                <div className="mt-6 flex items-center justify-between border-t border-line pt-6">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted">
                    Total
                  </span>
                  <span className="font-display text-2xl tracking-tight text-foreground">
                    {formatPkr(total)}
                  </span>
                </div>

                <Link
                  href="/checkout"
                  className="btn-energy group mt-7 inline-flex w-full items-center justify-center gap-3 whitespace-nowrap px-8 py-4 text-sm uppercase tracking-widest"
                >
                  Checkout
                  <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/shop"
                  className="mt-4 block text-center text-xs font-bold uppercase tracking-widest text-muted transition-colors duration-200 hover:text-foreground"
                >
                  Keep shopping
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </Section>
    </div>
  );
}
