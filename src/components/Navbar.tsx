"use client";

/**
 * Site navigation.
 *
 * Previously this was a floating pill that did nothing but sit there: no
 * sense of where you were, no reaction to the page, and a mobile menu that
 * was the only thing with any movement in it. Everything that reads session,
 * cart and settings state is unchanged — what is new is behaviour, all of it
 * on GSAP so it shares one ticker with the rest of the site instead of
 * running a second animation runtime in the header:
 *
 * - a reading-progress rail across the top, scrubbed by scroll position
 * - the bar retracts when you scroll down and comes back when you scroll
 *   up, so long pages give their full height to content
 * - an indicator that slides between links to show the current route,
 *   measured from the live DOM so it survives font loading and resizing
 * - a Flavours mega-menu carrying the actual four cans
 * - the cart badge pops when the count changes, so adding to cart from
 *   anywhere on the site is acknowledged up here
 *
 * Under prefers-reduced-motion every one of those still *works* — the bar
 * still hides, the indicator still moves, the menu still opens — it simply
 * arrives instantly instead of being tweened.
 */

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
    ShoppingCart,
    Menu,
    X,
    LogOut,
    LayoutDashboard,
    History,
    ChevronDown,
} from "lucide-react";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";
import { Magnetic } from "./Magnetic";
import { useCart } from "@/context/CartContext";
import { useSession, signOut } from "next-auth/react";
import { gsap, MOTION, prefersReducedMotion, registerGsap } from "@/lib/gsap";
import { FLAVOURS } from "@/lib/flavours";
import type { AppSetting } from "@/lib/types";

const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "Flavours", href: "/flavours" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
];

export const Navbar = ({ settings = [] }: { settings?: AppSetting[] }) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isFlavoursOpen, setIsFlavoursOpen] = useState(false);
    const { status, data: session } = useSession();
    const { getTotalItems } = useCart();
    const cartCount = getTotalItems();
    const pathname = usePathname();

    // Cart count comes from a storage-backed context, so the server and the
    // first client render disagree. Gate the badge on mount.
    const [mounted, setMounted] = useState(false);

    const rootRef = useRef<HTMLElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const progressRef = useRef<HTMLDivElement>(null);
    const indicatorRef = useRef<HTMLSpanElement>(null);
    const linksRef = useRef<HTMLDivElement>(null);
    const badgeRef = useRef<HTMLSpanElement>(null);
    const megaRef = useRef<HTMLDivElement>(null);
    const mobileRef = useRef<HTMLDivElement>(null);

    const getSetting = (key: string) => settings.find((s) => s.key === key)?.value;

    const isAdmin =
        (session?.user as { role?: string } | undefined)?.role === "ADMIN";

    useEffect(() => {
        const id = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(id);
    }, []);

    /* ---------------------------------------------------------------- */
    /* Progress rail + retract on scroll down                            */
    /* ---------------------------------------------------------------- */
    useGSAP(
        () => {
            registerGsap();
            const bar = barRef.current;
            const progress = progressRef.current;
            if (!bar || !progress) return;

            const reduced = prefersReducedMotion();

            gsap.set(progress, { scaleX: 0, transformOrigin: "left center" });
            gsap.to(progress, {
                scaleX: 1,
                ease: "none",
                scrollTrigger: {
                    start: 0,
                    end: () =>
                        document.documentElement.scrollHeight - window.innerHeight,
                    // scrub ties the rail to the scrollbar rather than
                    // animating toward it, so it can never lag behind.
                    scrub: true,
                    invalidateOnRefresh: true,
                },
            });

            // quickTo keeps one reusable tween instead of allocating a new
            // one on every scroll event.
            const moveY = gsap.quickTo(bar, "y", {
                duration: reduced ? 0 : 0.45,
                ease: "power3.out",
            });
            const moveScale = gsap.quickTo(bar, "scale", {
                duration: reduced ? 0 : 0.45,
                ease: "power3.out",
            });

            let last = 0;
            const onScroll = () => {
                const y = window.scrollY;
                const down = y > last && y > 160;
                last = y;
                // -140 clears the pill and its top offset completely.
                moveY(down ? -140 : 0);
                moveScale(y > 40 ? 0.94 : 1);
            };

            window.addEventListener("scroll", onScroll, { passive: true });
            onScroll();
            return () => window.removeEventListener("scroll", onScroll);
        },
        { scope: rootRef },
    );

    /* ---------------------------------------------------------------- */
    /* Active-route indicator                                            */
    /* ---------------------------------------------------------------- */
    useGSAP(
        () => {
            const indicator = indicatorRef.current;
            const container = linksRef.current;
            if (!indicator || !container) return;

            const active = container.querySelector<HTMLElement>(
                "[data-active='true']",
            );
            if (!active) {
                gsap.to(indicator, { opacity: 0, duration: MOTION.fast });
                return;
            }

            // Measured off the live DOM rather than stored widths: the
            // display face loads after first paint and changes every link's
            // width, which would leave a hardcoded indicator misaligned.
            const move = () => {
                const a = active.getBoundingClientRect();
                const c = container.getBoundingClientRect();
                gsap.to(indicator, {
                    x: a.left - c.left,
                    width: a.width,
                    opacity: 1,
                    duration: prefersReducedMotion() ? 0 : 0.42,
                    ease: "power3.out",
                });
            };

            move();
            window.addEventListener("resize", move);
            document.fonts?.ready.then(move).catch(() => {});
            return () => window.removeEventListener("resize", move);
        },
        { scope: rootRef, dependencies: [pathname] },
    );

    /* ---------------------------------------------------------------- */
    /* Cart badge pop                                                    */
    /* ---------------------------------------------------------------- */
    useGSAP(
        () => {
            const badge = badgeRef.current;
            if (!badge || !mounted || cartCount === 0) return;
            if (prefersReducedMotion()) return;
            gsap.fromTo(
                badge,
                { scale: 0.4 },
                { scale: 1, duration: 0.45, ease: MOTION.easeBack },
            );
        },
        { scope: rootRef, dependencies: [cartCount, mounted] },
    );

    /* ---------------------------------------------------------------- */
    /* Flavours mega-menu                                                */
    /* ---------------------------------------------------------------- */
    useGSAP(
        () => {
            const mega = megaRef.current;
            if (!mega) return;

            if (!isFlavoursOpen) {
                gsap.set(mega, { autoAlpha: 0, y: 8 });
                return;
            }
            const reduced = prefersReducedMotion();
            const tl = gsap.timeline();
            tl.to(mega, {
                autoAlpha: 1,
                y: 0,
                duration: reduced ? 0 : 0.34,
                ease: "power3.out",
            });
            if (!reduced) {
                tl.from(
                    mega.querySelectorAll("[data-mega-item]"),
                    {
                        opacity: 0,
                        y: 14,
                        duration: 0.4,
                        stagger: 0.05,
                        ease: MOTION.ease,
                    },
                    0.05,
                );
            }
        },
        { scope: rootRef, dependencies: [isFlavoursOpen] },
    );

    /* ---------------------------------------------------------------- */
    /* Mobile menu                                                       */
    /* ---------------------------------------------------------------- */
    useGSAP(
        () => {
            const panel = mobileRef.current;
            if (!panel) return;

            if (!isMobileMenuOpen) {
                gsap.set(panel, { autoAlpha: 0, y: 16 });
                return;
            }
            const reduced = prefersReducedMotion();
            const tl = gsap.timeline();
            tl.to(panel, {
                autoAlpha: 1,
                y: 0,
                duration: reduced ? 0 : 0.36,
                ease: "power3.out",
            });
            if (!reduced) {
                tl.from(
                    panel.querySelectorAll("[data-mobile-item]"),
                    {
                        opacity: 0,
                        x: -24,
                        duration: 0.42,
                        stagger: 0.06,
                        ease: MOTION.easeOut,
                    },
                    0.06,
                );
            }
        },
        { scope: rootRef, dependencies: [isMobileMenuOpen] },
    );

    // Any route change closes everything that floats.
    useEffect(() => {
        setIsMobileMenuOpen(false);
        setIsProfileOpen(false);
        setIsFlavoursOpen(false);
    }, [pathname]);

    const isCurrent = (href: string) =>
        href === "/" ? pathname === "/" : pathname.startsWith(href);

    return (
        <nav ref={rootRef}>
            {/* Reading progress. Fixed above the pill, full bleed. */}
            <div
                aria-hidden="true"
                className="fixed inset-x-0 top-0 z-[70] h-[2px] bg-transparent"
            >
                <div
                    ref={progressRef}
                    className="h-full w-full bg-gradient-to-r from-energy via-energy to-[#D8B4FE]"
                />
            </div>

            <div className="fixed top-4 md:top-8 left-0 right-0 z-50 flex justify-center px-3 md:px-6">
                <div
                    ref={barRef}
                    className="flex items-center gap-2 md:gap-4 lg:gap-8 min-w-max pl-3 pr-4 md:pl-6 md:pr-8 lg:pl-8 lg:pr-10 py-2 md:py-3 rounded-[24px] md:rounded-[32px] shadow-2xl relative"
                >
                    <div className="absolute inset-0 rounded-[inherit] glass-dark liquid-nav overflow-hidden -z-10" />

                    <Link href="/" className="flex items-center gap-1.5 md:gap-2 group">
                        <span className="w-8 h-8 md:w-10 md:h-10 bg-energy rounded-[12px] md:rounded-[14px] flex items-center justify-center text-foreground font-black text-lg md:text-xl overflow-hidden shadow-[0_0_20px_rgba(255,69,0,0.4)] transition-transform duration-500 group-hover:rotate-90 group-hover:scale-110">
                            {getSetting("LOGO_CHAR") || "B"}
                        </span>
                        <span className="hidden sm:block text-sm md:text-lg font-display tracking-tight text-foreground uppercase ml-0.5 md:ml-1">
                            {getSetting("BRAND_NAME") || "BUBBLOE"}
                        </span>
                    </Link>

                    <div className="h-6 w-[1px] bg-white/10 hidden md:block" />

                    {/* Desktop links, with the sliding current-route pill */}
                    <div
                        ref={linksRef}
                        className="relative hidden md:flex items-center gap-6 lg:gap-9"
                        onMouseLeave={() => setIsFlavoursOpen(false)}
                    >
                        <span
                            ref={indicatorRef}
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-2 left-0 h-[2px] rounded-full bg-energy opacity-0"
                        />
                        {navLinks.map((link) => {
                            const current = isCurrent(link.href);
                            const isFlavours = link.href === "/flavours";
                            return (
                                <div
                                    key={link.name}
                                    onMouseEnter={() => setIsFlavoursOpen(isFlavours)}
                                >
                                    <Magnetic>
                                        <Link
                                            href={link.href}
                                            data-active={current}
                                            aria-current={current ? "page" : undefined}
                                            className={cn(
                                                "relative block text-[10px] md:text-[11px] lg:text-[12px] font-display uppercase tracking-[0.2em] md:tracking-[0.28em] transition-colors duration-300",
                                                current
                                                    ? "text-foreground"
                                                    : "text-foreground/60 hover:text-foreground",
                                            )}
                                        >
                                            {link.name}
                                        </Link>
                                    </Magnetic>
                                </div>
                            );
                        })}

                        {/* Mega-menu. Kept mounted so GSAP can tween it both
                            ways; autoAlpha also sets visibility, so it is not
                            focusable while hidden. */}
                        <div
                            ref={megaRef}
                            className="invisible absolute left-1/2 top-full z-[80] mt-6 w-[34rem] -translate-x-1/2 rounded-[28px] border border-white/10 glass-dark p-5 opacity-0 shadow-[0_40px_90px_rgba(0,0,0,0.7)]"
                        >
                            <div className="grid grid-cols-4 gap-3">
                                {FLAVOURS.map((f) => (
                                    <Link
                                        key={f.id}
                                        href={`/flavours#${f.slug}`}
                                        data-mega-item
                                        className="group rounded-2xl border border-white/5 p-2 transition-colors duration-300 hover:border-white/20"
                                    >
                                        <span className="relative block aspect-square overflow-hidden rounded-xl">
                                            <Image
                                                src={f.image}
                                                alt={f.name}
                                                fill
                                                sizes="120px"
                                                className="object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        </span>
                                        <span
                                            className="mt-2 block text-[9px] font-black uppercase leading-tight tracking-widest"
                                            style={{ color: f.color }}
                                        >
                                            {f.name}
                                        </span>
                                        <span className="mt-1 block text-[9px] uppercase tracking-wider text-foreground/40">
                                            {f.notes[0]}
                                        </span>
                                    </Link>
                                ))}
                            </div>
                            <Link
                                href="/shop"
                                data-mega-item
                                className="mt-4 block rounded-2xl bg-energy/10 px-4 py-3 text-center text-[10px] font-black uppercase tracking-[0.25em] text-energy transition-colors duration-300 hover:bg-energy hover:text-[#140B06]"
                            >
                                Shop the full range
                            </Link>
                        </div>
                    </div>

                    <div className="h-6 w-[1px] bg-white/10" />

                    <div className="flex items-center gap-2">
                        <Magnetic>
                            <Link
                                href="/cart"
                                aria-label={`Cart, ${mounted ? cartCount : 0} items`}
                                className="relative w-10 h-10 md:w-12 md:h-12 rounded-[14px] md:rounded-[10px] glass flex items-center justify-center group transition-transform duration-200 hover:scale-110 active:scale-95"
                            >
                                <ShoppingCart className="w-5 h-5 text-foreground group-hover:text-energy transition-colors" />
                                {mounted && cartCount > 0 && (
                                    <span
                                        ref={badgeRef}
                                        className="absolute -top-1 -right-1 w-4 h-4 md:w-5 md:h-5 bg-energy text-[#140B06] text-[9px] md:text-[10px] flex items-center justify-center rounded-full font-black"
                                    >
                                        {cartCount}
                                    </span>
                                )}
                            </Link>
                        </Magnetic>

                        <div className="h-6 w-[1px] bg-white/10 mx-1 md:mx-2" />

                        {status === "authenticated" ? (
                            <div className="relative">
                                <Magnetic>
                                    <button
                                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                                        aria-expanded={isProfileOpen}
                                        className="flex items-center gap-2 pl-2 pr-4 py-2 glass rounded-full border border-white/10 hover:border-energy/50 transition-all duration-200 hover:scale-105 active:scale-95"
                                    >
                                        <span className="w-8 h-8 rounded-full bg-energy flex items-center justify-center text-foreground font-black text-xs">
                                            {session.user?.name?.[0].toUpperCase() || "U"}
                                        </span>
                                        <ChevronDown
                                            size={14}
                                            className={cn(
                                                "text-foreground/40 transition-transform duration-300",
                                                isProfileOpen && "rotate-180",
                                            )}
                                        />
                                    </button>
                                </Magnetic>

                                {isProfileOpen && (
                                    <div className="absolute top-full mt-4 right-0 w-64 glass-dark border border-white/10 rounded-[24px] p-4 shadow-2xl z-[100]">
                                        <div className="px-4 py-3 border-b border-white/5 mb-2">
                                            <p className="text-xs font-display uppercase tracking-widest text-foreground/40 mb-1">
                                                Signed in as
                                            </p>
                                            <p className="font-bold text-foreground truncate">
                                                {session.user?.email}
                                            </p>
                                        </div>

                                        <div className="space-y-1">
                                            {isAdmin && (
                                                <Link href="/admin">
                                                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-energy hover:text-black transition-all text-foreground font-bold text-xs uppercase tracking-widest group">
                                                        <LayoutDashboard
                                                            size={16}
                                                            className="text-energy group-hover:text-black"
                                                        />
                                                        Dashboard
                                                    </button>
                                                </Link>
                                            )}
                                            <Link href="/account/orders">
                                                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all text-foreground font-bold text-xs uppercase tracking-widest">
                                                    <History
                                                        size={16}
                                                        className="text-foreground/40"
                                                    />
                                                    Orders
                                                </button>
                                            </Link>
                                            <button
                                                onClick={() => signOut()}
                                                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 hover:text-red-500 transition-all text-foreground font-bold text-xs uppercase tracking-widest"
                                            >
                                                <LogOut
                                                    size={16}
                                                    className="text-foreground/40"
                                                />
                                                Logout
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link href="/login" className="hidden sm:block">
                                    <button className="text-[10px] font-display uppercase tracking-[0.2em] text-foreground/60 hover:text-foreground px-4 py-2 transition-colors">
                                        Login
                                    </button>
                                </Link>
                                <Link href="/signup">
                                    <button className="bg-energy text-[#140B06] text-[10px] font-display uppercase tracking-[0.2em] px-6 py-2.5 rounded-full shadow-[0_0_20px_rgba(255,69,0,0.2)] transition-transform duration-200 hover:scale-105 active:scale-95">
                                        Join
                                    </button>
                                </Link>
                            </div>
                        )}

                        <button
                            className="md:hidden w-10 h-10 rounded-[14px] glass flex items-center justify-center text-foreground"
                            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                            aria-expanded={isMobileMenuOpen}
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        >
                            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile menu */}
            <div
                ref={mobileRef}
                className="invisible fixed top-24 left-4 right-4 z-[60] glass-dark rounded-[36px] p-8 flex flex-col gap-5 md:hidden border border-white/20 shadow-[0_50px_100px_rgba(0,0,0,0.8)] opacity-0"
            >
                {navLinks.map((link) => (
                    <Link
                        key={link.name}
                        href={link.href}
                        data-mobile-item
                        className={cn(
                            "text-2xl font-display uppercase tracking-[0.25em] transition-colors block py-1",
                            isCurrent(link.href)
                                ? "text-energy"
                                : "text-foreground hover:text-energy",
                        )}
                        onClick={() => setIsMobileMenuOpen(false)}
                    >
                        {link.name}
                    </Link>
                ))}

                <div
                    data-mobile-item
                    className="mt-2 grid grid-cols-4 gap-2 border-t border-white/10 pt-5"
                >
                    {FLAVOURS.map((f) => (
                        <Link
                            key={f.id}
                            href={`/flavours#${f.slug}`}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="relative block aspect-square overflow-hidden rounded-xl border border-white/10"
                        >
                            <Image
                                src={f.image}
                                alt={f.name}
                                fill
                                sizes="80px"
                                className="object-cover"
                            />
                        </Link>
                    ))}
                </div>
            </div>
        </nav>
    );
};
