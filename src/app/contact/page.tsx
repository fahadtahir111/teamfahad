"use client";

/**
 * Contact.
 *
 * Redesigned shell around the same working form: still a POST to
 * /api/contact with { name, email, message } and the same four states, so
 * nothing about the submission path changes.
 */

import React, { useState } from "react";
import { AlertCircle, Check, Loader2, Mail, MapPin, Phone, Send } from "lucide-react";
import { Backdrop } from "@/components/ui/Backdrop";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useSettings } from "@/context/SettingsContext";
import { apiErrorMessage } from "@/lib/types";

type FormState = "idle" | "submitting" | "success" | "error";

const FIELD =
  "w-full rounded-xl border border-line bg-surface-1 px-4 py-3.5 text-sm text-foreground placeholder:text-faint transition-colors duration-200 focus:border-energy focus:outline-none";

export default function ContactPage() {
  const { getSetting } = useSettings();
  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const update =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("submitting");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Could not send your message");
      setState("success");
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      setError(apiErrorMessage(err, "Could not send your message"));
      setState("error");
    }
  };

  const details = [
    { icon: Mail, label: "Email", value: getSetting("CONTACT_EMAIL", "hello@bubbloe.com") },
    { icon: Phone, label: "Phone", value: getSetting("CONTACT_PHONE", "") },
    { icon: MapPin, label: "Where", value: getSetting("LOCATION", "Pakistan") },
  ].filter((d) => d.value);

  return (
    <div className="relative">
      <Backdrop tint="#98FFED" />

      <Section width="wide" space="lg" className="pt-32 md:pt-40">
        <Reveal>
          <SectionHeading
            eyebrow="Contact"
            title="Say something"
            lead="Stockist enquiries, feedback on a flavour, or something else entirely — it all reaches the same inbox."
          />
        </Reveal>

        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          {/* Details */}
          <div className="space-y-3">
            {details.map((detail, i) => (
              <Reveal key={detail.label} delay={i * 0.07}>
                <div className="card flex items-start gap-4 p-5">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-2 text-energy">
                    <detail.icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-faint">
                      {detail.label}
                    </p>
                    <p className="mt-1 break-words text-sm text-foreground">{detail.value}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Form */}
          <Reveal delay={0.1}>
            <form onSubmit={handleSubmit} className="card space-y-5 p-6 md:p-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="eyebrow mb-2 block">
                    Name
                  </label>
                  <input
                    id="name"
                    required
                    value={form.name}
                    onChange={update("name")}
                    placeholder="Your name"
                    className={FIELD}
                  />
                </div>
                <div>
                  <label htmlFor="email" className="eyebrow mb-2 block">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={update("email")}
                    placeholder="you@example.com"
                    className={FIELD}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="message" className="eyebrow mb-2 block">
                  Message
                </label>
                <textarea
                  id="message"
                  required
                  rows={6}
                  value={form.message}
                  onChange={update("message")}
                  placeholder="What would you like to tell us?"
                  className={`${FIELD} resize-none`}
                />
              </div>

              <button
                type="submit"
                disabled={state === "submitting" || state === "success"}
                className="btn-energy inline-flex w-full items-center justify-center gap-3 whitespace-nowrap px-8 py-4 text-sm uppercase tracking-widest disabled:cursor-not-allowed disabled:opacity-70"
              >
                {state === "submitting" && (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending
                  </>
                )}
                {state === "success" && (
                  <>
                    <Check className="h-4 w-4" /> Message received
                  </>
                )}
                {(state === "idle" || state === "error") && (
                  <>
                    <Send className="h-4 w-4" />
                    {state === "error" ? "Try again" : "Send message"}
                  </>
                )}
              </button>

              {state === "error" && (
                <p className="flex items-center gap-2 text-sm text-red-400">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </p>
              )}
              {state === "success" && (
                <p className="text-sm text-muted">
                  Thanks — we will get back to you shortly.
                </p>
              )}
            </form>
          </Reveal>
        </div>
      </Section>
    </div>
  );
}
