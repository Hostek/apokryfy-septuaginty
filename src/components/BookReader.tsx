"use client"

import { useState } from "react"
import { GITHUB_REPO_URL, type BookMeta } from "@/lib/books"
import { useReaderPrefs } from "@/lib/reader-prefs"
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

function IntroBlockView({
    block,
    nightMode,
}: {
    block: IntroBlock
    nightMode: boolean
}) {
    if (block.type === "paragraph") {
        return (
            <p className="leading-[1.78]">
                <InlineText nodes={block.content} nightMode={nightMode} />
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
                        <IntroBlockView
                            key={cIdx}
                            block={childBlock}
                            nightMode={nightMode}
                        />
                    ))}
                </li>
            ))}
        </ListTag>
    )
}

export function BookReader({ meta, parsed, hasPdfDownload }: BookReaderProps) {
    const [prefs, updatePrefs] = useReaderPrefs()
    const [activeFootnoteId, setActiveFootnoteId] = useState<number | null>(
        null,
    )
    const [introOpen, setIntroOpen] = useState<boolean>(true)

    const nightMode = prefs.theme === "night"

    const footnotesMap = new Map<number, FootnoteEntry>()
    for (const fn of parsed.footnotes) {
        footnotesMap.set(fn.id, fn)
    }

    const toggleFootnote = (id: number) => {
        setActiveFootnoteId((prev) => (prev === id ? null : id))
    }

    const proseSizeClass =
        prefs.fontSize === "sm"
            ? "text-[16px]"
            : prefs.fontSize === "lg"
              ? "text-[20px]"
              : "text-[18px]"

    return (
        <div
            className={`flex-1 transition-colors duration-200 ${
                nightMode
                    ? "bg-[#151412] text-[#e7e2d8]"
                    : "bg-background text-foreground"
            }`}
        >
            {/* Nagłówek wydania */}
            <section
                className={`border-b ${
                    nightMode ? "border-white/10" : "border-border/80"
                }`}
            >
                <div className="mx-auto max-w-[68ch] px-5 py-10 sm:px-6 sm:py-14">
                    <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                        <span
                            className={`rounded-full px-2.5 py-0.5 font-mono font-medium ${
                                nightMode
                                    ? "bg-amber-300/15 text-amber-200"
                                    : "bg-accent/10 text-accent"
                            }`}
                        >
                            {meta.version}
                        </span>
                        <span
                            className={
                                nightMode ? "text-stone-400" : "text-muted"
                            }
                        >
                            {meta.subtitle}
                        </span>
                        <span
                            lang="el"
                            className={`font-serif ${
                                nightMode ? "text-stone-400" : "text-muted"
                            }`}
                        >
                            • {meta.greekTitle}
                        </span>
                    </div>

                    <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-5xl">
                        {meta.title}
                    </h1>

                    <p
                        className={`mt-4 font-serif text-base italic leading-relaxed sm:text-lg ${
                            nightMode ? "text-stone-300" : "text-muted"
                        }`}
                    >
                        {meta.description}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
                        <a
                            href="#rozdzial-1"
                            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-medium transition-colors ${
                                nightMode
                                    ? "bg-amber-200 text-stone-900 hover:bg-amber-100"
                                    : "bg-accent text-white hover:bg-accent/90"
                            }`}
                        >
                            Przejdź do Rozdziału 1 ↓
                        </a>

                        {hasPdfDownload ? (
                            <a
                                href={`/downloads/${meta.pdfFileName}`}
                                download
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-medium transition-colors ${
                                    nightMode
                                        ? "border-white/15 hover:bg-white/5"
                                        : "border-border bg-white/60 hover:bg-surface"
                                }`}
                            >
                                Pobierz PDF ({meta.version})
                            </a>
                        ) : (
                            <span
                                title={`Dodaj plik public/downloads/${meta.pdfFileName}, aby włączyć pobieranie PDF`}
                                className={`inline-flex items-center rounded-lg border border-dashed px-3.5 py-2 text-xs ${
                                    nightMode
                                        ? "border-white/15 text-stone-400"
                                        : "border-border text-muted"
                                }`}
                            >
                                PDF w przygotowaniu
                            </span>
                        )}

                        <a
                            href={`/ksiegi/${meta.slug}/tex`}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-medium transition-colors ${
                                nightMode
                                    ? "border-white/15 hover:bg-white/5"
                                    : "border-border bg-white/60 hover:bg-surface"
                            }`}
                        >
                            Źródło (.tex)
                        </a>

                        <a
                            href={`${GITHUB_REPO_URL}/blob/main/content/tex/${meta.texFile}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`ml-auto text-xs underline underline-offset-4 ${
                                nightMode
                                    ? "text-stone-400 hover:text-stone-200"
                                    : "text-muted hover:text-foreground"
                            }`}
                        >
                            GitHub / Zgłoś błąd
                        </a>
                    </div>
                </div>
            </section>

            {/* Przyklejony pasek nawigacji i ustawień czytnika */}
            <div
                className={`sticky top-0 z-20 border-b backdrop-blur-md ${
                    nightMode
                        ? "border-white/10 bg-[#151412]/90"
                        : "border-border/80 bg-background/90"
                }`}
            >
                <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-5 py-2.5 sm:px-8">
                    {/* Skok do sekcji i rozdziałów */}
                    <nav
                        aria-label="Nawigacja po księdze"
                        className="flex flex-wrap items-center gap-1.5 text-xs"
                    >
                        {parsed.introSections.length > 0 && (
                            <a
                                href="#wstep"
                                className={`rounded-md px-2 py-1 font-medium transition-colors ${
                                    nightMode
                                        ? "hover:bg-white/10 text-stone-300"
                                        : "hover:bg-surface text-muted hover:text-foreground"
                                }`}
                            >
                                Wstęp
                            </a>
                        )}
                        <span
                            className={
                                nightMode ? "text-stone-600" : "text-border"
                            }
                        >
                            |
                        </span>
                        {parsed.chapters.map((ch) => (
                            <a
                                key={ch.number}
                                href={`#rozdzial-${ch.number}`}
                                className={`rounded-md px-2 py-1 font-mono transition-colors ${
                                    nightMode
                                        ? "text-stone-300 hover:bg-white/10"
                                        : "text-muted hover:bg-surface hover:text-foreground"
                                }`}
                            >
                                R.{ch.number}
                            </a>
                        ))}
                        {parsed.footnotes.length > 0 && (
                            <>
                                <span
                                    className={
                                        nightMode
                                            ? "text-stone-600"
                                            : "text-border"
                                    }
                                >
                                    |
                                </span>
                                <a
                                    href="#przypisy"
                                    className={`rounded-md px-2 py-1 transition-colors ${
                                        nightMode
                                            ? "text-stone-300 hover:bg-white/10"
                                            : "text-muted hover:bg-surface hover:text-foreground"
                                    }`}
                                >
                                    Przypisy ({parsed.footnotes.length})
                                </a>
                            </>
                        )}
                    </nav>

                    {/* Ustawienia czytnika */}
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <div
                            className={`flex items-center rounded-md border p-0.5 ${
                                nightMode ? "border-white/15" : "border-border"
                            }`}
                        >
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
                                            ? nightMode
                                                ? "bg-white/15 text-white"
                                                : "bg-surface text-foreground"
                                            : nightMode
                                              ? "text-stone-400 hover:text-stone-200"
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
                            className={`cursor-pointer rounded-md border px-2.5 py-1 transition-colors ${
                                nightMode
                                    ? "border-white/15 text-stone-300 hover:bg-white/10"
                                    : "border-border text-muted hover:bg-surface hover:text-foreground"
                            }`}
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
                            className={`cursor-pointer rounded-md border px-2.5 py-1 transition-colors ${
                                nightMode
                                    ? "border-white/15 text-stone-300 hover:bg-white/10"
                                    : "border-border text-muted hover:bg-surface hover:text-foreground"
                            }`}
                        >
                            {prefs.showVerses ? "Numery: wł." : "Numery: wył."}
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                updatePrefs({
                                    theme: nightMode ? "paper" : "night",
                                })
                            }
                            className={`cursor-pointer rounded-md border px-2.5 py-1 font-medium transition-colors ${
                                nightMode
                                    ? "border-amber-300/30 bg-amber-300/10 text-amber-200 hover:bg-amber-300/20"
                                    : "border-border bg-surface/80 text-foreground hover:bg-surface"
                            }`}
                        >
                            {nightMode ? "Tryb: Papier" : "Tryb: Noc"}
                        </button>
                    </div>
                </div>
            </div>

            {/* Główna kolumna książki */}
            <article className="mx-auto max-w-[68ch] px-5 py-10 sm:px-6 sm:py-14">
                {/* WSTĘP */}
                {parsed.introSections.length > 0 && (
                    <section
                        id="wstep"
                        className={`scroll-mt-20 rounded-xl border p-6 sm:p-8 ${
                            nightMode
                                ? "border-white/10 bg-white/[0.03]"
                                : "border-border/80 bg-surface/45"
                        }`}
                    >
                        <div className="flex items-center justify-between gap-4">
                            <h2 className="font-serif text-2xl font-bold tracking-tight">
                                Wstęp
                            </h2>
                            <button
                                type="button"
                                onClick={() => setIntroOpen((o) => !o)}
                                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                                    nightMode
                                        ? "bg-white/10 text-stone-200 hover:bg-white/15"
                                        : "bg-background text-muted hover:text-foreground border border-border"
                                }`}
                            >
                                {introOpen ? "Zwiń wstęp" : "Rozwiń wstęp"}
                            </button>
                        </div>

                        {introOpen && (
                            <div
                                className={`mt-6 space-y-8 font-serif ${proseSizeClass}`}
                            >
                                {parsed.introSections.map((section) => (
                                    <div key={section.id} className="space-y-3">
                                        <h3
                                            className={`font-sans text-sm font-semibold uppercase tracking-wider ${
                                                nightMode
                                                    ? "text-amber-200/90"
                                                    : "text-accent"
                                            }`}
                                        >
                                            {section.title}
                                        </h3>
                                        <div className="space-y-3.5">
                                            {section.blocks.map(
                                                (block, bIdx) => (
                                                    <IntroBlockView
                                                        key={bIdx}
                                                        block={block}
                                                        nightMode={nightMode}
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

                {/* ROZDZIAŁY */}
                <div className="mt-14 space-y-16 font-serif">
                    {parsed.chapters.map((chapter) => (
                        <section
                            key={chapter.number}
                            id={`rozdzial-${chapter.number}`}
                            className="scroll-mt-20"
                        >
                            <div className="mb-8 flex items-center gap-4">
                                <div
                                    className={`h-px flex-1 ${
                                        nightMode ? "bg-white/10" : "bg-border"
                                    }`}
                                />
                                <h2 className="text-center font-serif text-2xl font-bold tracking-wide sm:text-3xl">
                                    Rozdział {chapter.number}
                                </h2>
                                <div
                                    className={`h-px flex-1 ${
                                        nightMode ? "bg-white/10" : "bg-border"
                                    }`}
                                />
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

                                    return (
                                        <div key={pIdx} className="space-y-3">
                                            {prefs.layout === "continuous" ? (
                                                <p className="leading-[1.82] sm:text-justify">
                                                    <InlineText
                                                        nodes={paragraph}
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
                                                        nightMode={nightMode}
                                                    />
                                                </p>
                                            ) : (
                                                <div className="space-y-2.5">
                                                    {splitParagraphIntoVerses(
                                                        paragraph,
                                                    ).map(
                                                        (verseNodes, vIdx) => (
                                                            <p
                                                                key={vIdx}
                                                                className="leading-[1.78]"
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
                                                                    nightMode={
                                                                        nightMode
                                                                    }
                                                                />
                                                            </p>
                                                        ),
                                                    )}
                                                </div>
                                            )}

                                            {activeFootnote && (
                                                <div
                                                    className={`rounded-lg border px-4 py-3 font-serif text-[0.86em] leading-relaxed ${
                                                        nightMode
                                                            ? "border-amber-300/25 bg-amber-300/10 text-stone-200"
                                                            : "border-accent/25 bg-surface text-foreground"
                                                    }`}
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div>
                                                            <span
                                                                className={`mr-2 font-sans text-xs font-semibold ${
                                                                    nightMode
                                                                        ? "text-amber-200"
                                                                        : "text-accent"
                                                                }`}
                                                            >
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
                                                                nightMode={
                                                                    nightMode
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

                {/* SPIS PRZYPISÓW NA DOLE */}
                {parsed.footnotes.length > 0 && (
                    <section
                        id="przypisy"
                        className={`mt-16 scroll-mt-20 border-t pt-10 ${
                            nightMode ? "border-white/10" : "border-border"
                        }`}
                    >
                        <h2 className="font-serif text-xl font-bold">
                            Przypisy do przekładu
                        </h2>
                        <ol className="mt-5 space-y-3 font-serif text-sm leading-relaxed">
                            {parsed.footnotes.map((fn) => (
                                <li key={fn.id} className="flex gap-3">
                                    <span
                                        className={`shrink-0 font-sans text-xs font-semibold ${
                                            nightMode
                                                ? "text-amber-200"
                                                : "text-accent"
                                        }`}
                                    >
                                        [{fn.id}]
                                    </span>
                                    <div>
                                        {fn.chapterNumber !== null &&
                                            fn.verseNumber !== null && (
                                                <a
                                                    href={`#w-${fn.chapterNumber}-${fn.verseNumber}`}
                                                    className={`mr-2 font-sans text-xs underline underline-offset-2 ${
                                                        nightMode
                                                            ? "text-stone-400 hover:text-stone-200"
                                                            : "text-muted hover:text-foreground"
                                                    }`}
                                                >
                                                    {fn.chapterNumber},
                                                    {fn.verseNumber}
                                                </a>
                                            )}
                                        <InlineText
                                            nodes={fn.content}
                                            nightMode={nightMode}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </section>
                )}
            </article>
        </div>
    )
}
