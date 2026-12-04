"use client"

import { useSyncExternalStore } from "react"

export type ReaderTheme = "paper" | "night"
export type ReaderFontSize = "sm" | "md" | "lg"
export type ReaderLayout = "continuous" | "verses"

export interface ReaderPrefs {
    theme: ReaderTheme
    fontSize: ReaderFontSize
    layout: ReaderLayout
    showVerses: boolean
}

const STORAGE_KEY = "apokryfy-reader-prefs-v1"
const DEFAULT_SERIALIZED = "paper|md|continuous|1"

const listeners = new Set<() => void>()

function emitChange() {
    for (const listener of listeners) {
        listener()
    }
}

function subscribe(callback: () => void): () => void {
    listeners.add(callback)
    const onStorage = (e: StorageEvent) => {
        if (e.key === STORAGE_KEY) callback()
    }
    window.addEventListener("storage", onStorage)
    return () => {
        listeners.delete(callback)
        window.removeEventListener("storage", onStorage)
    }
}

function getSnapshot(): string {
    try {
        return window.localStorage.getItem(STORAGE_KEY) ?? DEFAULT_SERIALIZED
    } catch {
        return DEFAULT_SERIALIZED
    }
}

function getServerSnapshot(): string {
    return DEFAULT_SERIALIZED
}

function parsePrefs(raw: string): ReaderPrefs {
    const [t, f, l, v] = raw.split("|")
    return {
        theme: t === "night" ? "night" : "paper",
        fontSize: f === "sm" || f === "lg" ? f : "md",
        layout: l === "verses" ? "verses" : "continuous",
        showVerses: v !== "0",
    }
}

function serializePrefs(prefs: ReaderPrefs): string {
    return `${prefs.theme}|${prefs.fontSize}|${prefs.layout}|${prefs.showVerses ? "1" : "0"}`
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
            window.localStorage.setItem(STORAGE_KEY, serializePrefs(next))
        } catch {
            // ignoruj brak dostępu do localStorage
        }
        emitChange()
    }

    return [prefs, updatePrefs]
}
