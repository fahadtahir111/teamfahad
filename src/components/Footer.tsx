"use client";

import React from "react";
import Link from "next/link";
import { Zap, Github, Twitter, Instagram, MessageCircle } from "lucide-react";
import type { AppSetting } from "@/lib/types";

export const Footer = ({ settings = [] }: { settings?: AppSetting[] }) => {
    const getSetting = (key: string) => settings.find(s => s.key === key)?.value;
    return (
        <footer className="bg-background border-t border-white/5 py-20 px-6">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-energy rounded-xl flex items-center justify-center text-foreground font-display text-xl">
                            {getSetting("LOGO_CHAR") || "B"}
                        </div>
                        <span className="text-2xl font-display tracking-tight uppercase text-foreground">
                            {getSetting("BRAND_NAME") || "BUBBLOE"}
                        </span>
                    </div>
                    <p className="text-foreground/40 font-medium text-sm leading-relaxed">
                        {getSetting("FOOTER_DESCRIPTION") || "Premium energy drinks engineered for maximum performance. Experience explosive flavors with natural ingredients."}
                    </p>
                    <div className="flex flex-col gap-2">
                        <p className="text-foreground/50 font-bold text-xs uppercase tracking-wider">
                            CEO: <span className="text-energy">{getSetting("FOOTER_CEO") || "Muhammad Fahad"}</span>
                        </p>
                        <p className="text-foreground/40 font-medium text-xs">
                            Made in <span className="text-energy font-bold">{getSetting("FOOTER_COUNTRY") || "Pakistan"}</span>
                        </p>
                    </div>
                    <div className="flex gap-4">
                        {getSetting("SOCIAL_X") && (
                            <a href={getSetting("SOCIAL_X")} target="_blank" rel="noopener noreferrer">
                                <Twitter className="w-5 h-5 text-foreground/40 hover:text-energy cursor-pointer transition-colors" />
                            </a>
                        )}
                        {getSetting("SOCIAL_INSTAGRAM") && (
                            <a href={getSetting("SOCIAL_INSTAGRAM")} target="_blank" rel="noopener noreferrer">
                                <Instagram className="w-5 h-5 text-foreground/40 hover:text-energy cursor-pointer transition-colors" />
                            </a>
                        )}
                        {getSetting("SOCIAL_DISCORD") && (
                            <a href={getSetting("SOCIAL_DISCORD")} target="_blank" rel="noopener noreferrer">
                                <MessageCircle className="w-5 h-5 text-foreground/40 hover:text-energy cursor-pointer transition-colors" />
                            </a>
                        )}
                    </div>
                </div>

                <div className="flex flex-col gap-6">
                    <h4 className="text-sm font-display uppercase tracking-widest text-foreground/60">Product</h4>
                    <div className="flex flex-col gap-3">
                        <Link href="/shop" className="text-sm font-medium text-foreground/40 hover:text-foreground transition-colors">Shop</Link>
                        <Link href="/flavours" className="text-sm font-medium text-foreground/40 hover:text-foreground transition-colors">Flavours</Link>
                        <Link href="/cart" className="text-sm font-medium text-foreground/40 hover:text-foreground transition-colors">Cart</Link>
                        <Link href="/account/orders" className="text-sm font-medium text-foreground/40 hover:text-foreground transition-colors">My Orders</Link>
                    </div>
                </div>

                <div className="flex flex-col gap-6">
                    <h4 className="text-sm font-display uppercase tracking-widest text-foreground/60">Company</h4>
                    <div className="flex flex-col gap-3">
                        <Link href="/about" className="text-sm font-medium text-foreground/40 hover:text-foreground transition-colors">About</Link>
                        <Link href="/contact" className="text-sm font-medium text-foreground/40 hover:text-foreground transition-colors">Contact</Link>
                        <Link href="/login" className="text-sm font-medium text-foreground/40 hover:text-foreground transition-colors">Login</Link>
                        <Link href="/signup" className="text-sm font-medium text-foreground/40 hover:text-foreground transition-colors">Sign Up</Link>
                    </div>
                </div>

                <div className="flex flex-col gap-6 text-right items-end justify-end">
                    <div className="bg-energy/10 p-6 rounded-[32px] border border-energy/20">
                        <Zap className="text-energy w-8 h-8 mb-2 ml-auto" />
                        <p className="text-xs font-display uppercase tracking-widest text-energy">Get in touch</p>
                        <div className="mt-4 flex flex-col gap-1 items-end">
                            {getSetting("CONTACT_EMAIL") && (
                                <a href={`mailto:${getSetting("CONTACT_EMAIL")}`} className="text-xs font-bold text-foreground/60 hover:text-energy transition-colors">{getSetting("CONTACT_EMAIL")}</a>
                            )}
                            {getSetting("CONTACT_PHONE") && (
                                <a href={`tel:${getSetting("CONTACT_PHONE")}`} className="text-xs font-bold text-foreground/60 hover:text-energy transition-colors">{getSetting("CONTACT_PHONE")}</a>
                            )}
                            <Link href="/contact" className="text-xs font-black text-energy mt-1">CONTACT US →</Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex flex-col gap-2">
                    <p className="text-[10px] font-display uppercase tracking-widest text-foreground/20 italic">
                        {getSetting("FOOTER_TEXT") || `© ${new Date().getFullYear()} ${getSetting("BRAND_NAME") || "BUBBLOE"}. ALL RIGHTS RESERVED.`}
                    </p>
                    <p className="text-[10px] font-medium text-foreground/30">
                        Made in <span className="text-energy font-bold">{getSetting("FOOTER_COUNTRY") || "Pakistan"}</span> | CEO: <span className="text-energy font-bold">{getSetting("FOOTER_CEO") || "Muhammad Fahad"}</span>
                    </p>
                    <p className="text-xs font-medium text-foreground/50">
                        Managed by <strong className="text-foreground/70">Optirix Solutions</strong> ·{" "}
                        <a href="https://www.optirixsolutions.com" target="_blank" rel="noopener noreferrer" className="hover:text-energy hover:underline transition-colors">
                            www.optirixsolutions.com
                        </a>
                    </p>
                </div>
                <div className="flex gap-8">
                    <Link href="#" className="text-[10px] font-display uppercase tracking-widest text-foreground/20 hover:text-energy transition-colors italic">Privacy Policy</Link>
                    <Link href="#" className="text-[10px] font-display uppercase tracking-widest text-foreground/20 hover:text-energy transition-colors italic">Terms of Service</Link>
                </div>
            </div>
        </footer>
    );
};
