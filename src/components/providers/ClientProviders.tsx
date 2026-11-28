"use client";

import { SessionProvider } from "next-auth/react";
import { CartProvider } from "@/context/CartContext";
import { SettingsProvider } from "@/context/SettingsContext";
import { AnalyticsWrapper } from "./AnalyticsWrapper";

export function ClientProviders({ children }: { children: React.ReactNode }) {
    return (
        <SessionProvider>
            <SettingsProvider>
                <CartProvider>
                    <AnalyticsWrapper />
                    {children}
                </CartProvider>
            </SettingsProvider>
        </SessionProvider>
    );
}
