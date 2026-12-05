"use client"

import { useLayoutEffect } from "react"
import {
    applyThemeToDocument,
    useReaderPrefs,
    type ReaderTheme,
} from "@/lib/reader-prefs"

const THEME_OPTIONS: { value: ReaderTheme; label: string; title: string }[] = [
    { value: "paper", label: "Papier", title: "Jasny motyw (Papier)" },
    { value: "night", label: "Noc", title: "Ciemny motyw (Noc)" },
    { value: "system", label: "System", title: "Dopasuj do systemu" },
]

function ThemeIcon({ theme }: { theme: ReaderTheme }) {
    if (theme === "paper") {
        return (
            <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="h-3.5 w-3.5"
            >
                <circle cx="8" cy="8" r="3" />
                <path
                    strokeLinecap="round"
                    d="M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.58 3.58l1.06 1.06M11.36 11.36l1.06 1.06M12.42 3.58l-1.06 1.06M4.64 11.36l-1.06 1.06"
                />
            </svg>
        )
    }
    if (theme === "night") {
        return (
            <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="h-3.5 w-3.5"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13.25 9.85A5.5 5.5 0 0 1 6.15 2.75a5.5 5.5 0 1 0 7.1 7.1Z"
                />
            </svg>
        )
    }
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="h-3.5 w-3.5"
        >
            <rect x="2" y="2.75" width="12" height="8.5" rx="1.5" />
            <path strokeLinecap="round" d="M5.5 13.5h5M8 11.25v2.25" />
        </svg>
    )
}

export function ThemeSwitcher() {
    const [prefs, updatePrefs] = useReaderPrefs()

    useLayoutEffect(() => {
        applyThemeToDocument(prefs.theme)
        if (prefs.theme !== "system") return

        const media = window.matchMedia("(prefers-color-scheme: dark)")
        const onChange = () => applyThemeToDocument("system")
        media.addEventListener("change", onChange)
        return () => media.removeEventListener("change", onChange)
    }, [prefs.theme])

    const currentOption =
        THEME_OPTIONS.find((opt) => opt.value === prefs.theme) ??
        THEME_OPTIONS[0]

    const cycleTheme = () => {
        const idx = THEME_OPTIONS.findIndex((o) => o.value === prefs.theme)
        const next = THEME_OPTIONS[(idx + 1) % THEME_OPTIONS.length]
        updatePrefs({ theme: next.value })
    }

    return (
        <div className="flex items-center">
            {/* Kompaktowy przycisk na wąskie ekrany */}
            <button
                type="button"
                onClick={cycleTheme}
                aria-label={`Motyw: ${currentOption.label}. Kliknij, aby zmienić.`}
                title={`Motyw: ${currentOption.label}`}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-surface/70 px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-surface sm:hidden"
            >
                <ThemeIcon theme={prefs.theme} />
            </button>

            {/* Pełny przełącznik Papier / Noc / System */}
            <div
                role="group"
                aria-label="Wybór motywu kolorystycznego"
                className="hidden items-center rounded-lg border border-border bg-surface/60 p-0.5 sm:inline-flex"
            >
                {THEME_OPTIONS.map((opt) => {
                    const active = prefs.theme === opt.value
                    return (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => updatePrefs({ theme: opt.value })}
                            aria-pressed={active}
                            title={opt.title}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                                active
                                    ? "bg-background text-foreground shadow-xs"
                                    : "text-muted hover:text-foreground"
                            }`}
                        >
                            <ThemeIcon theme={opt.value} />
                            <span>{opt.label}</span>
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
