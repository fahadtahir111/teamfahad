"use client";

/**
 * Create account.
 *
 * Same flow as before — POST /api/auth/signup with { name, email, password },
 * then on to /login — inside the shared AuthShell.
 */

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/ui/AuthShell";
import { apiErrorMessage } from "@/lib/types";

const FIELD =
  "w-full rounded-xl border border-line bg-surface-1 px-4 py-3.5 text-sm text-foreground placeholder:text-faint transition-colors duration-200 focus:border-energy focus:outline-none";

export default function SignupPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        window.location.href = "/login";
      } else {
        setError(data.error || "Something went wrong");
      }
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to connect to the server"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Join"
      title={
        <>
          Create your
          <br />
          account
        </>
      }
      lead="Track orders, check out faster, and hear about new flavours first."
      image="/images/hero-female.jpg"
      imageAlt="Drinking BUBBLOE"
      footer={
        <>
          Already have one?{" "}
          <Link href="/login" className="font-bold text-energy hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="name" className="eyebrow mb-2 block">
            Name
          </label>
          <input
            id="name"
            required
            autoComplete="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
            autoComplete="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="you@example.com"
            className={FIELD}
          />
        </div>

        <div>
          <label htmlFor="password" className="eyebrow mb-2 block">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="new-password"
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
            placeholder="••••••••"
            className={FIELD}
          />
        </div>

        {error && (
          <p className="flex items-center gap-2 text-sm text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="btn-energy group inline-flex w-full items-center justify-center gap-3 whitespace-nowrap px-8 py-4 text-sm uppercase tracking-widest disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Creating account
            </>
          ) : (
            <>
              Create account
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
