"use client";

/**
 * Sign in.
 *
 * Same credentials flow as before — next-auth `signIn("credentials")` with
 * `redirect: false`, then a hard navigation on success — inside the shared
 * AuthShell so it matches the rest of the site.
 */

import React, { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/ui/AuthShell";

const FIELD =
  "w-full rounded-xl border border-line bg-surface-1 px-4 py-3.5 text-sm text-foreground placeholder:text-faint transition-colors duration-200 focus:border-energy focus:outline-none";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password");
      } else {
        window.location.href = "/admin";
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Account"
      title={
        <>
          Welcome
          <br />
          back
        </>
      }
      lead="Sign in to see your orders and check out faster."
      image="/images/hero-male.jpg"
      imageAlt="Drinking BUBBLOE"
      footer={
        <>
          No account yet?{" "}
          <Link href="/signup" className="font-bold text-energy hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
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
            autoComplete="current-password"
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
              <Loader2 className="h-4 w-4 animate-spin" /> Signing in
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
