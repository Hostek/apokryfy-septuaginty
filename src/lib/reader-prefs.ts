"use client"

import { useSyncExternalStore } from "react"

export type ReaderTheme = "paper" | "night" | "system"
export type ResolvedTheme = "paper" | "night"
export type ReaderFontSize = "sm" | "md" | "lg"
export type ReaderLayout = "continuous" | "verses"

export interface ReaderPrefs {
    theme: ReaderTheme
    fontSize: ReaderFontSize
    layout: ReaderLayout
    showVerses: boolean
    introCollapsedByDefault: boolean
}

export const PREFS_STORAGE_KEY = "apokryfy-reader-prefs-v1"
const DEFAULT_SERIALIZED = "paper|md|continuous|1|0"

const listeners = new Set<() => void>()

function emitChange() {
    for (const listener of listeners) {
        listener()
    }
}

function subscribe(callback: () => void): () => void {
    listeners.add(callback)
    const onStorage = (e: StorageEvent) => {
        if (e.key === PREFS_STORAGE_KEY) {
            applyThemeToDocument(parsePrefs(getSnapshot()).theme)
            callback()
        }
    }
    window.addEventListener("storage", onStorage)
    return () => {
        listeners.delete(callback)
        window.removeEventListener("storage", onStorage)
    }
}

function getSnapshot(): string {
    try {
        return (
            window.localStorage.getItem(PREFS_STORAGE_KEY) ??
            DEFAULT_SERIALIZED
        )
    } catch {
        return DEFAULT_SERIALIZED
    }
}

function getServerSnapshot(): string {
    return DEFAULT_SERIALIZED
}

function parsePrefs(raw: string): ReaderPrefs {
    const [t, f, l, v, c] = raw.split("|")
    return {
        theme: t === "night" || t === "system" ? t : "paper",
        fontSize: f === "sm" || f === "lg" ? f : "md",
        layout: l === "verses" ? "verses" : "continuous",
        showVerses: v !== "0",
        introCollapsedByDefault: c === "1",
    }
}

function serializePrefs(prefs: ReaderPrefs): string {
    return `${prefs.theme}|${prefs.fontSize}|${prefs.layout}|${prefs.showVerses ? "1" : "0"}|${prefs.introCollapsedByDefault ? "1" : "0"}`
}

export function resolveTheme(theme: ReaderTheme): ResolvedTheme {
    if (theme === "night") return "night"
    if (theme === "paper") return "paper"
    if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
        return "night"
    }
    return "paper"
}

export function applyThemeToDocument(theme: ReaderTheme): ResolvedTheme {
    const resolved = resolveTheme(theme)
    if (typeof document !== "undefined") {
        document.documentElement.setAttribute("data-theme", resolved)
        document.documentElement.style.colorScheme =
            resolved === "night" ? "dark" : "light"
    }
    return resolved
}

export function useReaderPrefs(): [
    ReaderPrefs,
    (patch: Partial<ReaderPrefs>) => void,
] {
    const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
    const prefs = parsePrefs(raw)

    const updatePrefs = (patch: Partial<ReaderPrefs>) => {
        const next: ReaderPrefs = { ...prefs, ...patch }
        try {
            window.localStorage.setItem(PREFS_STORAGE_KEY, serializePrefs(next))
        } catch {
            // ignoruj brak dostępu do localStorage
        }
        if ("theme" in patch) {
            applyThemeToDocument(next.theme)
        }
        emitChange()
    }

    return [prefs, updatePrefs]
}

const PROGRESS_STORAGE_KEY = "apokryfy-reading-progress-v1"
const progressListeners = new Set<() => void>()

function emitProgressChange() {
    for (const listener of progressListeners) {
        listener()
    }
}

function subscribeProgress(callback: () => void): () => void {
    progressListeners.add(callback)
    const onStorage = (e: StorageEvent) => {
        if (e.key === PROGRESS_STORAGE_KEY) callback()
    }
    window.addEventListener("storage", onStorage)
    return () => {
        progressListeners.delete(callback)
        window.removeEventListener("storage", onStorage)
    }
}

function getProgressSnapshot(): string {
    try {
        return window.localStorage.getItem(PROGRESS_STORAGE_KEY) ?? "{}"
    } catch {
        return "{}"
    }
}

function getProgressServerSnapshot(): string {
    return "{}"
}

function parseProgressMap(raw: string): Record<string, number> {
    try {
        const parsed: unknown = JSON.parse(raw)
        if (!parsed || typeof parsed !== "object") return {}
        const out: Record<string, number> = {}
        for (const [k, v] of Object.entries(parsed)) {
            if (typeof v === "number" && Number.isInteger(v) && v >= 1) {
                out[k] = v
            }
        }
        return out
    } catch {
        return {}
    }
}

export function saveLastReadChapter(slug: string, chapter: number): void {
    if (!Number.isInteger(chapter) || chapter < 1) return
    const current = parseProgressMap(getProgressSnapshot())
    if (current[slug] === chapter) return
    current[slug] = chapter
    try {
        window.localStorage.setItem(
            PROGRESS_STORAGE_KEY,
            JSON.stringify(current),
        )
    } catch {
        // ignoruj brak dostępu do localStorage
    }
    emitProgressChange()
}

export function useLastReadChapter(slug: string): number | null {
    const raw = useSyncExternalStore(
        subscribeProgress,
        getProgressSnapshot,
        getProgressServerSnapshot,
    )
    const map = parseProgressMap(raw)
    return map[slug] ?? null
}
