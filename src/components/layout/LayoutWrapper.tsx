"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MaintenanceOverlay } from "@/components/layout/MaintenanceOverlay";
import { useSettings } from "@/context/SettingsContext";

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAdminPage = pathname?.startsWith("/admin");
    const { settings, getSetting } = useSettings();

    const isMaintenance = getSetting("STORE_STATUS") === "MAINTENANCE";

    useEffect(() => {
        const title = getSetting("SITE_TITLE");
        if (title) document.title = title;

        // Apply admin theme colors as CSS variables
        const root = document.documentElement;
        const themeMap: Record<string, string> = {
            theme_primaryColor: "--brand-energy",
            theme_backgroundColor: "--background",
            theme_textColor: "--foreground",
        };
        for (const s of settings) {
            const cssVar = themeMap[s.key];
            if (cssVar && s.value) root.style.setProperty(cssVar, s.value);
        }
    }, [settings, getSetting]);

    return (
        <>
            {isMaintenance && !isAdminPage && (
                <MaintenanceOverlay
                    message={getSetting("MAINTENANCE_MESSAGE")}
                    socialLinks={{
                        instagram: getSetting("SOCIAL_INSTAGRAM"),
                        twitter: getSetting("SOCIAL_X"),
                        discord: getSetting("SOCIAL_DISCORD")
                    }}
                />
            )}
            {!isAdminPage && <Navbar settings={settings} />}
            {children}
            {!isAdminPage && <Footer settings={settings} />}
        </>
    );
}
