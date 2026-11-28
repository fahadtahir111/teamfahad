"use client";

import React, { useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Send, Mail, Phone, MapPin } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

export default function ContactPage() {
    const [formState, setFormState] = useState<"idle" | "submitting" | "success" | "error">("idle");
    const [form, setForm] = useState({ name: "", email: "", message: "" });
    const { getSetting } = useSettings();

    // Mouse move effect for the form container
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const mouseX = useSpring(x);
    const mouseY = useSpring(y);

    const rotateX = useTransform(mouseY, [-0.5, 0.5], ["5deg", "-5deg"]);
    const rotateY = useTransform(mouseX, [-0.5, 0.5], ["-5deg", "5deg"]);

    const handleMouseMove = (e: React.MouseEvent) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const xPct = (e.clientX - rect.left) / rect.width - 0.5;
        const yPct = (e.clientY - rect.top) / rect.height - 0.5;
        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormState("submitting");
        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            if (!res.ok) throw new Error("Failed");
            setFormState("success");
            setForm({ name: "", email: "", message: "" });
        } catch {
            setFormState("error");
        }
    };

    return (
        <div className="min-h-screen bg-background pt-24 md:pt-32 pb-12 md:pb-20 px-4 md:px-6 flex items-center justify-center overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-energy/10 rounded-full blur-[120px]" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-mint/10 rounded-full blur-[120px]" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                className="relative z-10 w-full max-w-2xl glass p-6 md:p-8 lg:p-12 rounded-[32px] md:rounded-[40px] shadow-2xl"
            >
                <header className="mb-10 text-center">
                    <h1 className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-display tracking-tight mb-3 md:mb-4 text-foreground">
                        GET IN <span className="text-energy uppercase">TOUCH</span>
                    </h1>
                    <p className="text-foreground/60 font-medium text-sm md:text-base">
                        Have questions about our energy drinks? We&apos;re here to help you power up your day.
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-4 md:gap-6 text-xs md:text-sm font-bold text-foreground/60">
                        {getSetting("CONTACT_EMAIL") && (
                            <a href={`mailto:${getSetting("CONTACT_EMAIL")}`} className="flex items-center gap-2 hover:text-energy transition-colors">
                                <Mail className="w-4 h-4 text-energy" /> {getSetting("CONTACT_EMAIL")}
                            </a>
                        )}
                        {getSetting("CONTACT_PHONE") && (
                            <a href={`tel:${getSetting("CONTACT_PHONE")}`} className="flex items-center gap-2 hover:text-energy transition-colors">
                                <Phone className="w-4 h-4 text-energy" /> {getSetting("CONTACT_PHONE")}
                            </a>
                        )}
                        {getSetting("LOCATION") && (
                            <span className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-energy" /> {getSetting("LOCATION")}
                            </span>
                        )}
                    </div>
                </header>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-display uppercase tracking-widest text-foreground/50 ml-2 md:ml-4 mb-1 md:mb-2 block">Full Name</label>
                            <input
                                type="text"
                                required
                                value={form.name}
                                onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                                className="w-full bg-white/5 border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 py-3 md:py-4 outline-none focus:border-energy/50 transition-colors text-foreground font-medium placeholder-white/30"
                                placeholder="John Doe"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-display uppercase tracking-widest text-foreground/50 ml-2 md:ml-4 mb-1 md:mb-2 block">Email Address</label>
                            <input
                                type="email"
                                required
                                value={form.email}
                                onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
                                className="w-full bg-white/5 border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 py-3 md:py-4 outline-none focus:border-energy/50 transition-colors text-foreground font-medium placeholder-white/30"
                                placeholder="john@example.com"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-display uppercase tracking-widest text-foreground/50 ml-2 md:ml-4 mb-1 md:mb-2 block">Message</label>
                        <textarea
                            rows={4}
                            required
                            value={form.message}
                            onChange={(e) => setForm(f => ({ ...f, message: e.target.value }))}
                            className="w-full bg-white/5 border border-white/10 rounded-xl md:rounded-2xl px-4 md:px-6 py-3 md:py-4 outline-none focus:border-energy/50 transition-colors text-foreground font-medium resize-none placeholder-white/30"
                            placeholder="What's on your mind?"
                        />
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`w-full py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-base md:text-xl flex items-center justify-center gap-3 transition-all ${formState === "success" ? "bg-green-500" : formState === "error" ? "bg-red-500" : "bg-energy"
                            } text-foreground shadow-xl shadow-energy/20`}
                        disabled={formState === "submitting"}
                    >
                        {(formState === "idle" || formState === "error") && (
                            <>
                                {formState === "error" ? "TRY AGAIN" : "SEND MESSAGE"}
                                <Send className="w-6 h-6" />
                            </>
                        )}
                        {formState === "submitting" && (
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                className="w-8 h-8 border-4 border-white border-t-transparent rounded-full"
                            />
                        )}
                        {formState === "success" && "MESSAGE RECEIVED"}
                    </motion.button>
                    {formState === "error" && (
                        <p className="text-center text-red-400 text-sm font-bold">Something went wrong. Please try again.</p>
                    )}
                </form>
            </motion.div>
        </div>
    );
}
