"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

interface Setting {
    key: string;
    value: string;
    category?: string;
}

interface SettingsContextType {
    settings: Setting[];
    isLoading: boolean;
    getSetting: (key: string, fallback?: string) => string;
}

const SettingsContext = createContext<SettingsContextType>({
    settings: [],
    isLoading: true,
    getSetting: (_key, fallback = "") => fallback,
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
    const [settings, setSettings] = useState<Setting[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        fetch("/api/settings")
            .then(res => res.json())
            .then(data => {
                if (!cancelled) setSettings(Array.isArray(data) ? data : []);
            })
            .catch(() => {
                if (!cancelled) setSettings([]);
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });
        return () => { cancelled = true; };
    }, []);

    const getSetting = useCallback(
        (key: string, fallback = "") => settings.find(s => s.key === key)?.value || fallback,
        [settings]
    );

    return (
        <SettingsContext.Provider value={{ settings, isLoading, getSetting }}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    return useContext(SettingsContext);
}
