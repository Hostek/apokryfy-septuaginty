"use client"

import {
    useEffect,
    useRef,
    useState,
    useSyncExternalStore,
} from "react"
import { GITHUB_REPO_URL, type BookMeta } from "@/lib/books-catalog"
import {
    saveLastReadChapter,
    useLastReadChapter,
    useReaderPrefs,
} from "@/lib/reader-prefs"
import type {
    FootnoteEntry,
    InlineNode,
    IntroBlock,
    ParsedBook,
} from "@/lib/tex-parser"
import { InlineText } from "./InlineText"

interface BookReaderProps {
    meta: BookMeta
    parsed: ParsedBook
    hasPdfDownload: boolean
}

function splitParagraphIntoVerses(nodes: InlineNode[]): InlineNode[][] {
    const groups: InlineNode[][] = []
    let current: InlineNode[] = []

    for (const node of nodes) {
        if (node.type === "verse" && current.length > 0) {
            groups.push(current)
            current = [node]
        } else {
            current.push(node)
        }
    }

    if (current.length > 0) {
        groups.push(current)
    }

    return groups
}

function getVerseNumber(nodes: InlineNode[]): number | null {
    const first = nodes[0]
    return first && first.type === "verse" ? first.number : null
}

function collectFootnoteIds(nodes: InlineNode[]): number[] {
    const ids: number[] = []
    for (const node of nodes) {
        if (node.type === "footnote") {
            ids.push(node.id)
        } else if (node.type === "italic" || node.type === "bold") {
            ids.push(...collectFootnoteIds(node.children))
        }
    }
    return ids
}

function subscribeHash(callback: () => void): () => void {
    window.addEventListener("hashchange", callback)
    window.addEventListener("popstate", callback)
    return () => {
        window.removeEventListener("hashchange", callback)
        window.removeEventListener("popstate", callback)
    }
}

function getHashSnapshot(): string {
    return window.location.hash
}

function getHashServerSnapshot(): string {
    return ""
}

async function copyToClipboard(text: string): Promise<boolean> {
    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text)
            return true
        }
    } catch {
        // przejście do metody awaryjnej poniżej
    }
    try {
        const textarea = document.createElement("textarea")
        textarea.value = text
        textarea.setAttribute("readonly", "")
        textarea.style.position = "fixed"
        textarea.style.opacity = "0"
        document.body.appendChild(textarea)
        textarea.select()
        const ok = document.execCommand("copy")
        document.body.removeChild(textarea)
        return ok
    } catch {
        return false
    }
}

function IntroBlockView({ block }: { block: IntroBlock }) {
    if (block.type === "paragraph") {
        return (
            <p className="leading-[1.78]">
                <InlineText nodes={block.content} />
            </p>
        )
    }

    const ListTag = block.ordered ? "ol" : "ul"
    return (
        <ListTag
            className={`my-3 space-y-2.5 pl-6 ${
                block.ordered ? "list-decimal" : "list-disc"
            }`}
        >
            {block.items.map((itemBlocks, idx) => (
                <li key={idx} className="space-y-2 leading-[1.75]">
                    {itemBlocks.map((childBlock, cIdx) => (
                        <IntroBlockView key={cIdx} block={childBlock} />
                    ))}
                </li>
            ))}
        </ListTag>
    )
}

export function BookReader({ meta, parsed, hasPdfDownload }: BookReaderProps) {
    const [prefs, updatePrefs] = useReaderPrefs()
    const savedChapter = useLastReadChapter(meta.slug)
    const locationHash = useSyncExternalStore(
        subscribeHash,
        getHashSnapshot,
        getHashServerSnapshot,
    )

    const [activeFootnoteId, setActiveFootnoteId] = useState<number | null>(
        null,
    )
    const [introOverride, setIntroOverride] = useState<boolean | null>(null)
    const [activeSection, setActiveSection] = useState<string | null>(null)
    const [readProgress, setReadProgress] = useState<number>(0)
    const [copiedVerseId, setCopiedVerseId] = useState<string | null>(null)
    const [copyToast, setCopyToast] = useState<string | null>(null)

    const articleRef = useRef<HTMLElement | null>(null)
    const navRef = useRef<HTMLElement | null>(null)
    const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const introOpen = introOverride ?? !prefs.introCollapsedByDefault
    const hashVerseId = locationHash.startsWith("#w-")
        ? locationHash.slice(1)
        : null
    const highlightedVerseId = copiedVerseId ?? hashVerseId

    const footnotesMap = new Map<number, FootnoteEntry>()
    for (const fn of parsed.footnotes) {
        footnotesMap.set(fn.id, fn)
    }

    useEffect(() => {
        const sectionIds: string[] = []
        if (parsed.introSections.length > 0) sectionIds.push("wstep")
        for (const ch of parsed.chapters) {
            sectionIds.push(`rozdzial-${ch.number}`)
        }
        if (parsed.footnotes.length > 0) sectionIds.push("przypisy")

        let rafId = 0

        const updateScrollState = () => {
            rafId = 0
            const article = articleRef.current
            if (article) {
                const rect = article.getBoundingClientRect()
                const articleBottom = window.scrollY + rect.bottom
                const maxScroll = Math.max(
                    1,
                    articleBottom - window.innerHeight,
                )
                const atPageBottom =
                    window.innerHeight + window.scrollY >=
                    document.documentElement.scrollHeight - 24
                const rawPct = atPageBottom
                    ? 100
                    : (window.scrollY / maxScroll) * 100
                const clamped = Math.min(
                    100,
                    Math.max(0, Math.round(rawPct * 10) / 10),
                )
                setReadProgress((prev) =>
                    Math.abs(prev - clamped) >= 0.2 ||
                    clamped === 0 ||
                    clamped === 100
                        ? clamped
                        : prev,
                )
            }

            const anchorY = 135
            let current: string | null = null
            for (const id of sectionIds) {
                const el = document.getElementById(id)
                if (!el) continue
                if (el.getBoundingClientRect().top <= anchorY) {
                    current = id
                } else {
                    break
                }
            }

            setActiveSection((prev) => (prev === current ? prev : current))

            if (current?.startsWith("rozdzial-")) {
                const chNum = Number.parseInt(
                    current.slice("rozdzial-".length),
                    10,
                )
                if (!Number.isNaN(chNum)) {
                    saveLastReadChapter(meta.slug, chNum)
                }
            }
        }

        const onScrollOrResize = () => {
            if (rafId) return
            rafId = window.requestAnimationFrame(updateScrollState)
        }

        rafId = window.requestAnimationFrame(updateScrollState)
        window.addEventListener("scroll", onScrollOrResize, { passive: true })
        window.addEventListener("resize", onScrollOrResize, { passive: true })

        return () => {
            if (rafId) window.cancelAnimationFrame(rafId)
            window.removeEventListener("scroll", onScrollOrResize)
            window.removeEventListener("resize", onScrollOrResize)
        }
    }, [meta.slug, parsed.chapters, parsed.footnotes.length, parsed.introSections.length])

    useEffect(() => {
        if (!activeSection || !navRef.current) return
        const nav = navRef.current
        if (nav.scrollWidth <= nav.clientWidth) return
        const activeLink = nav.querySelector<HTMLElement>(
            `[data-nav-id="${activeSection}"]`,
        )
        if (!activeLink) return
        const targetLeft =
            activeLink.offsetLeft -
            nav.clientWidth / 2 +
            activeLink.offsetWidth / 2
        nav.scrollTo({
            left: Math.max(0, targetLeft),
            behavior: "smooth",
        })
    }, [activeSection])

    useEffect(() => {
        return () => {
            if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
        }
    }, [])

    const toggleFootnote = (id: number) => {
        setActiveFootnoteId((prev) => (prev === id ? null : id))
    }

    const handleCopyVerseLink = async (
        chapterNumber: number,
        verseNumber: number,
    ) => {
        const verseId = `w-${chapterNumber}-${verseNumber}`
        const url = `${window.location.origin}${window.location.pathname}#${verseId}`
        const copied = await copyToClipboard(url)
        setCopiedVerseId(verseId)
        setCopyToast(
            copied
                ? `Skopiowano link do wersetu ${chapterNumber},${verseNumber}`
                : `Werset ${chapterNumber},${verseNumber} (#${verseId})`,
        )
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
        copyTimerRef.current = setTimeout(() => {
            setCopiedVerseId(null)
            setCopyToast(null)
        }, 2600)
    }

    const proseSizeClass =
        prefs.fontSize === "sm"
            ? "text-[16px]"
            : prefs.fontSize === "lg"
              ? "text-[20px]"
              : "text-[18px]"

    const hasResumeChapter =
        savedChapter !== null &&
        savedChapter > 1 &&
        savedChapter <= meta.chapterCount

    return (
        <div className="flex-1 bg-background text-foreground transition-colors duration-200">
            {/* Cieniutki pasek postępu lektury na samej górze ekranu */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-transparent"
            >
                <div
                    className="h-full bg-accent transition-[width] duration-100 ease-out"
                    style={{ width: `${readProgress}%` }}
                />
            </div>

            {/* Nagłówek wydania */}
            <section className="border-b border-border/80">
                <div className="mx-auto max-w-[68ch] px-5 py-10 sm:px-6 sm:py-14">
                    <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full bg-accent/10 px-2.5 py-0.5 font-mono font-medium text-accent">
                            {meta.version}
                        </span>
                        <span className="text-muted">{meta.subtitle}</span>
                        <span lang="el" className="font-serif text-muted">
                            • {meta.greekTitle}
                        </span>
                    </div>

                    <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-5xl">
                        {meta.title}
                    </h1>

                    <p className="mt-4 font-serif text-base italic leading-relaxed text-muted sm:text-lg">
                        {meta.description}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
                        {hasResumeChapter ? (
                            <>
                                <a
                                    href={`#rozdzial-${savedChapter}`}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 font-medium text-accent-foreground transition-colors hover:bg-accent/90"
                                >
                                    Czytaj dalej (Rozdział {savedChapter}) ↓
                                </a>
                                <a
                                    href="#rozdzial-1"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 font-medium transition-colors hover:bg-surface"
                                >
                                    Od początku
                                </a>
                            </>
                        ) : (
                            <a
                                href="#rozdzial-1"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 font-medium text-accent-foreground transition-colors hover:bg-accent/90"
                            >
                                Przejdź do Rozdziału 1 ↓
                            </a>
                        )}

                        {hasPdfDownload ? (
                            <a
                                href={`/downloads/${meta.pdfFileName}`}
                                download
                                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 font-medium transition-colors hover:bg-surface"
                            >
                                Pobierz PDF ({meta.version})
                            </a>
                        ) : (
                            <span
                                title={`Dodaj plik public/downloads/${meta.pdfFileName}, aby włączyć pobieranie PDF`}
                                className="inline-flex items-center rounded-lg border border-dashed border-border px-3.5 py-2 text-xs text-muted"
                            >
                                PDF w przygotowaniu
                            </span>
                        )}

                        <a
                            href={`/ksiegi/${meta.slug}/tex`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 font-medium transition-colors hover:bg-surface"
                        >
                            Źródło (.tex)
                        </a>

                        <a
                            href={`${GITHUB_REPO_URL}/blob/main/content/tex/${meta.texFile}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-auto text-xs text-muted underline underline-offset-4 hover:text-foreground"
                        >
                            GitHub / Zgłoś błąd
                        </a>
                    </div>
                </div>
            </section>

            {/* Przyklejony pasek nawigacji i ustawień czytnika */}
            <div className="sticky top-0 z-20 border-b border-border/80 bg-background/90 backdrop-blur-md">
                <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2.5 px-5 py-2.5 sm:px-8">
                    <nav
                        ref={navRef}
                        aria-label="Nawigacja po księdze"
                        className="flex max-w-full items-center gap-1 overflow-x-auto text-xs sm:flex-wrap"
                    >
                        {parsed.introSections.length > 0 && (
                            <a
                                href="#wstep"
                                data-nav-id="wstep"
                                aria-current={
                                    activeSection === "wstep"
                                        ? "location"
                                        : undefined
                                }
                                className={`shrink-0 rounded-md px-2 py-1 font-medium transition-colors ${
                                    activeSection === "wstep"
                                        ? "bg-accent/15 font-semibold text-accent"
                                        : "text-muted hover:bg-surface hover:text-foreground"
                                }`}
                            >
                                Wstęp
                            </a>
                        )}
                        <span className="shrink-0 text-border">|</span>
                        {parsed.chapters.map((ch) => {
                            const sectionId = `rozdzial-${ch.number}`
                            const isActive = activeSection === sectionId
                            return (
                                <a
                                    key={ch.number}
                                    href={`#${sectionId}`}
                                    data-nav-id={sectionId}
                                    aria-current={
                                        isActive ? "location" : undefined
                                    }
                                    className={`shrink-0 rounded-md px-2 py-1 font-mono transition-colors ${
                                        isActive
                                            ? "bg-accent/15 font-semibold text-accent ring-1 ring-accent/25"
                                            : "text-muted hover:bg-surface hover:text-foreground"
                                    }`}
                                >
                                    R.{ch.number}
                                </a>
                            )
                        })}
                        {parsed.footnotes.length > 0 && (
                            <>
                                <span className="shrink-0 text-border">|</span>
                                <a
                                    href="#przypisy"
                                    data-nav-id="przypisy"
                                    aria-current={
                                        activeSection === "przypisy"
                                            ? "location"
                                            : undefined
                                    }
                                    className={`shrink-0 rounded-md px-2 py-1 transition-colors ${
                                        activeSection === "przypisy"
                                            ? "bg-accent/15 font-semibold text-accent"
                                            : "text-muted hover:bg-surface hover:text-foreground"
                                    }`}
                                >
                                    Przypisy ({parsed.footnotes.length})
                                </a>
                            </>
                        )}
                    </nav>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <div className="flex items-center rounded-md border border-border p-0.5">
                            {(["sm", "md", "lg"] as const).map((size) => (
                                <button
                                    key={size}
                                    type="button"
                                    onClick={() =>
                                        updatePrefs({ fontSize: size })
                                    }
                                    aria-label={`Rozmiar tekstu ${size}`}
                                    className={`cursor-pointer rounded px-2 py-0.5 font-medium transition-colors ${
                                        prefs.fontSize === size
                                            ? "bg-surface text-foreground"
                                            : "text-muted hover:text-foreground"
                                    }`}
                                >
                                    {size === "sm"
                                        ? "A-"
                                        : size === "md"
                                          ? "A"
                                          : "A+"}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                updatePrefs({
                                    layout:
                                        prefs.layout === "continuous"
                                            ? "verses"
                                            : "continuous",
                                })
                            }
                            className="cursor-pointer rounded-md border border-border px-2.5 py-1 text-muted transition-colors hover:bg-surface hover:text-foreground"
                        >
                            {prefs.layout === "continuous"
                                ? "Układ: akapity"
                                : "Układ: wersety"}
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                updatePrefs({ showVerses: !prefs.showVerses })
                            }
                            className="cursor-pointer rounded-md border border-border px-2.5 py-1 text-muted transition-colors hover:bg-surface hover:text-foreground"
                        >
                            {prefs.showVerses ? "Numery: wł." : "Numery: wył."}
                        </button>
                    </div>
                </div>
            </div>

            {/* Główna kolumna książki */}
            <article
                ref={articleRef}
                className="mx-auto max-w-[68ch] px-5 py-10 sm:px-6 sm:py-14"
            >
                {parsed.introSections.length > 0 && (
                    <section
                        id="wstep"
                        className="scroll-mt-20 rounded-xl border border-border/80 bg-surface/45 p-6 sm:p-8"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="font-serif text-2xl font-bold tracking-tight">
                                Wstęp
                            </h2>
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        updatePrefs({
                                            introCollapsedByDefault:
                                                !prefs.introCollapsedByDefault,
                                        })
                                        setIntroOverride(null)
                                    }}
                                    title="Zapamiętaj zwinięcie Wstępu na stałe w preferencjach"
                                    className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                                        prefs.introCollapsedByDefault
                                            ? "border-accent/35 bg-accent/10 text-accent"
                                            : "border-border bg-background/70 text-muted hover:text-foreground"
                                    }`}
                                >
                                    {prefs.introCollapsedByDefault
                                        ? "Domyślnie zwinięty ✓"
                                        : "Zwijaj na stałe"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIntroOverride(!introOpen)}
                                    className="cursor-pointer rounded-md border border-border bg-background px-3 py-1 text-xs font-medium text-muted transition-colors hover:text-foreground"
                                >
                                    {introOpen ? "Zwiń wstęp" : "Rozwiń wstęp"}
                                </button>
                            </div>
                        </div>

                        {introOpen && (
                            <div
                                className={`mt-6 space-y-8 font-serif ${proseSizeClass}`}
                            >
                                {parsed.introSections.map((section) => (
                                    <div key={section.id} className="space-y-3">
                                        <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-accent">
                                            {section.title}
                                        </h3>
                                        <div className="space-y-3.5">
                                            {section.blocks.map(
                                                (block, bIdx) => (
                                                    <IntroBlockView
                                                        key={bIdx}
                                                        block={block}
                                                    />
                                                ),
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                <div className="mt-14 space-y-16 font-serif">
                    {parsed.chapters.map((chapter) => (
                        <section
                            key={chapter.number}
                            id={`rozdzial-${chapter.number}`}
                            className="scroll-mt-20"
                        >
                            <div className="mb-8 flex items-center gap-3">
                                <div className="h-px flex-1 bg-border" />
                                <span
                                    aria-hidden="true"
                                    className="text-xs text-accent/70"
                                >
                                    ◇
                                </span>
                                <h2 className="px-1 text-center font-serif text-2xl font-bold tracking-wide sm:text-3xl">
                                    Rozdział {chapter.number}
                                </h2>
                                <span
                                    aria-hidden="true"
                                    className="text-xs text-accent/70"
                                >
                                    ◇
                                </span>
                                <div className="h-px flex-1 bg-border" />
                            </div>

                            <div className={`space-y-5 ${proseSizeClass}`}>
                                {chapter.paragraphs.map((paragraph, pIdx) => {
                                    const footnoteIdsInParagraph =
                                        collectFootnoteIds(paragraph)
                                    const activeFootnote =
                                        activeFootnoteId !== null &&
                                        footnoteIdsInParagraph.includes(
                                            activeFootnoteId,
                                        )
                                            ? footnotesMap.get(activeFootnoteId)
                                            : undefined
                                    const verseGroups =
                                        splitParagraphIntoVerses(paragraph)

                                    return (
                                        <div key={pIdx} className="space-y-3">
                                            {prefs.layout === "continuous" ? (
                                                <p
                                                    className={`leading-[1.82] sm:text-justify ${
                                                        pIdx === 0
                                                            ? "flow-root"
                                                            : ""
                                                    }`}
                                                >
                                                    {verseGroups.map(
                                                        (verseNodes, vIdx) => {
                                                            const verseNum =
                                                                getVerseNumber(
                                                                    verseNodes,
                                                                )
                                                            const verseId =
                                                                verseNum !==
                                                                null
                                                                    ? `w-${chapter.number}-${verseNum}`
                                                                    : undefined
                                                            const isHighlighted =
                                                                verseId !==
                                                                    undefined &&
                                                                highlightedVerseId ===
                                                                    verseId
                                                            return (
                                                                <span
                                                                    key={vIdx}
                                                                >
                                                                    {vIdx > 0 &&
                                                                        " "}
                                                                    <span
                                                                        id={
                                                                            verseId
                                                                        }
                                                                        className={`scroll-mt-24 transition-colors duration-500 ${
                                                                            isHighlighted
                                                                                ? "rounded bg-highlight px-1 -mx-0.5 ring-1 ring-accent/25"
                                                                                : ""
                                                                        }`}
                                                                    >
                                                                        <InlineText
                                                                            nodes={
                                                                                verseNodes
                                                                            }
                                                                            chapterNumber={
                                                                                chapter.number
                                                                            }
                                                                            showVerses={
                                                                                prefs.showVerses
                                                                            }
                                                                            activeFootnoteId={
                                                                                activeFootnoteId
                                                                            }
                                                                            onToggleFootnote={
                                                                                toggleFootnote
                                                                            }
                                                                            onCopyVerseLink={
                                                                                handleCopyVerseLink
                                                                            }
                                                                            dropCap={
                                                                                pIdx ===
                                                                                    0 &&
                                                                                vIdx ===
                                                                                    0
                                                                            }
                                                                            omitVerseId
                                                                        />
                                                                    </span>
                                                                </span>
                                                            )
                                                        },
                                                    )}
                                                </p>
                                            ) : (
                                                <div className="space-y-2.5">
                                                    {verseGroups.map(
                                                        (verseNodes, vIdx) => {
                                                            const verseNum =
                                                                getVerseNumber(
                                                                    verseNodes,
                                                                )
                                                            const verseId =
                                                                verseNum !==
                                                                null
                                                                    ? `w-${chapter.number}-${verseNum}`
                                                                    : undefined
                                                            const isHighlighted =
                                                                verseId !==
                                                                    undefined &&
                                                                highlightedVerseId ===
                                                                    verseId
                                                            const isDropCap =
                                                                pIdx === 0 &&
                                                                vIdx === 0
                                                            return (
                                                                <p
                                                                    key={vIdx}
                                                                    id={verseId}
                                                                    className={`scroll-mt-24 leading-[1.78] transition-colors duration-500 ${
                                                                        isDropCap
                                                                            ? "flow-root"
                                                                            : ""
                                                                    } ${
                                                                        isHighlighted
                                                                            ? "rounded-md bg-highlight px-2 py-0.5 -mx-2 ring-1 ring-accent/25"
                                                                            : ""
                                                                    }`}
                                                                >
                                                                    <InlineText
                                                                        nodes={
                                                                            verseNodes
                                                                        }
                                                                        chapterNumber={
                                                                            chapter.number
                                                                        }
                                                                        showVerses={
                                                                            prefs.showVerses
                                                                        }
                                                                        activeFootnoteId={
                                                                            activeFootnoteId
                                                                        }
                                                                        onToggleFootnote={
                                                                            toggleFootnote
                                                                        }
                                                                        onCopyVerseLink={
                                                                            handleCopyVerseLink
                                                                        }
                                                                        dropCap={
                                                                            isDropCap
                                                                        }
                                                                        omitVerseId
                                                                    />
                                                                </p>
                                                            )
                                                        },
                                                    )}
                                                </div>
                                            )}

                                            {activeFootnote && (
                                                <div className="rounded-lg border border-accent/25 bg-surface px-4 py-3 font-serif text-[0.86em] leading-relaxed text-foreground">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div>
                                                            <span className="mr-2 font-sans text-xs font-semibold text-accent">
                                                                Przypis [
                                                                {
                                                                    activeFootnote.id
                                                                }
                                                                ]
                                                            </span>
                                                            <InlineText
                                                                nodes={
                                                                    activeFootnote.content
                                                                }
                                                            />
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setActiveFootnoteId(
                                                                    null,
                                                                )
                                                            }
                                                            aria-label="Zamknij przypis"
                                                            className="cursor-pointer font-sans text-xs opacity-60 hover:opacity-100"
                                                        >
                                                            ✕
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        </section>
                    ))}
                </div>

                {/* Ozdobny separator z rombem ◇ (nawiązanie do strony tytułowej w .tex) */}
                <div
                    aria-hidden="true"
                    className="mt-14 flex items-center justify-center gap-4"
                >
                    <div className="h-px w-20 bg-border" />
                    <span className="text-sm text-accent/70">◇</span>
                    <div className="h-px w-20 bg-border" />
                </div>

                {parsed.footnotes.length > 0 && (
                    <section
                        id="przypisy"
                        className="mt-12 scroll-mt-20 border-t border-border pt-10"
                    >
                        <h2 className="font-serif text-xl font-bold">
                            Przypisy do przekładu
                        </h2>
                        <ol className="mt-5 space-y-3 font-serif text-sm leading-relaxed">
                            {parsed.footnotes.map((fn) => (
                                <li key={fn.id} className="flex gap-3">
                                    <span className="shrink-0 font-sans text-xs font-semibold text-accent">
                                        [{fn.id}]
                                    </span>
                                    <div>
                                        {fn.chapterNumber !== null &&
                                            fn.verseNumber !== null && (
                                                <a
                                                    href={`#w-${fn.chapterNumber}-${fn.verseNumber}`}
                                                    className="mr-2 font-sans text-xs text-muted underline underline-offset-2 hover:text-foreground"
                                                >
                                                    {fn.chapterNumber},
                                                    {fn.verseNumber}
                                                </a>
                                            )}
                                        <InlineText nodes={fn.content} />
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </section>
                )}
            </article>

            {/* Powiadomienie po skopiowaniu linku do wersetu */}
            {copyToast && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed bottom-5 right-5 z-50 rounded-lg border border-border bg-surface px-4 py-2.5 text-xs font-medium text-foreground shadow-lg"
                >
                    {copyToast}
                </div>
            )}
        </div>
    )
}
