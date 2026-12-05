"use client"

import type { InlineNode } from "@/lib/tex-parser"

interface InlineTextProps {
    nodes: InlineNode[]
    chapterNumber?: number
    showVerses?: boolean
    activeFootnoteId?: number | null
    onToggleFootnote?: (id: number) => void
    onCopyVerseLink?: (chapterNumber: number, verseNumber: number) => void
    dropCap?: boolean
    omitVerseId?: boolean
}

const DROPCAP_PATTERN = /^(\s*)([„«"'(\u201E\u201C]?)(\p{L})([\s\S]*)$/u

export function InlineText({
    nodes,
    chapterNumber,
    showVerses = true,
    activeFootnoteId,
    onToggleFootnote,
    onCopyVerseLink,
    dropCap = false,
    omitVerseId = false,
}: InlineTextProps) {
    const dropCapIndex = dropCap
        ? nodes.findIndex(
              (n) => n.type === "text" && DROPCAP_PATTERN.test(n.text),
          )
        : -1

    return (
        <>
            {nodes.map((node, idx) => {
                switch (node.type) {
                    case "text": {
                        if (idx === dropCapIndex) {
                            const match = node.text.match(DROPCAP_PATTERN)
                            if (match) {
                                const [, leadingSpace, quote, letter, rest] =
                                    match
                                return (
                                    <span key={idx}>
                                        {leadingSpace}
                                        {quote && (
                                            <span className="float-left mr-0.5 pt-[0.2em] font-serif text-muted">
                                                {quote}
                                            </span>
                                        )}
                                        <span className="float-left pt-[0.06em] pr-[0.12em] font-serif text-[3.05em] font-bold leading-[0.84] text-accent">
                                            {letter}
                                        </span>
                                        {rest}
                                    </span>
                                )
                            }
                        }
                        return <span key={idx}>{node.text}</span>
                    }

                    case "italic":
                        return (
                            <em key={idx} className="italic">
                                <InlineText
                                    nodes={node.children}
                                    chapterNumber={chapterNumber}
                                    showVerses={showVerses}
                                    activeFootnoteId={activeFootnoteId}
                                    onToggleFootnote={onToggleFootnote}
                                    onCopyVerseLink={onCopyVerseLink}
                                    omitVerseId={omitVerseId}
                                />
                            </em>
                        )

                    case "bold":
                        return (
                            <strong key={idx} className="font-semibold">
                                <InlineText
                                    nodes={node.children}
                                    chapterNumber={chapterNumber}
                                    showVerses={showVerses}
                                    activeFootnoteId={activeFootnoteId}
                                    onToggleFootnote={onToggleFootnote}
                                    onCopyVerseLink={onCopyVerseLink}
                                    omitVerseId={omitVerseId}
                                />
                            </strong>
                        )

                    case "greek":
                        return (
                            <span
                                key={idx}
                                lang="el"
                                className="font-serif tracking-normal"
                            >
                                {node.text}
                            </span>
                        )

                    case "verse": {
                        if (!showVerses) return null
                        const isDropCapVerse =
                            dropCapIndex !== -1 && idx < dropCapIndex
                        const verseId =
                            !omitVerseId && chapterNumber
                                ? `w-${chapterNumber}-${node.number}`
                                : undefined
                        return (
                            <sup
                                key={idx}
                                id={verseId}
                                className={`select-none font-sans text-[0.72em] font-semibold tracking-tight text-accent ${
                                    isDropCapVerse
                                        ? "float-left mr-1 mt-[0.2em]"
                                        : "mr-1"
                                }`}
                            >
                                {chapterNumber && onCopyVerseLink ? (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            onCopyVerseLink(
                                                chapterNumber,
                                                node.number,
                                            )
                                        }
                                        aria-label={`Kopiuj link do wersetu ${chapterNumber},${node.number}`}
                                        title={`Kopiuj link do wersetu ${chapterNumber},${node.number}`}
                                        className="cursor-pointer rounded px-0.5 transition-colors hover:bg-accent/15 hover:underline decoration-accent/60 underline-offset-2"
                                    >
                                        {node.number}
                                    </button>
                                ) : (
                                    node.number
                                )}
                            </sup>
                        )
                    }

                    case "footnote": {
                        const isActive = activeFootnoteId === node.id
                        return (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => onToggleFootnote?.(node.id)}
                                aria-expanded={isActive}
                                aria-label={`Przypis ${node.id}`}
                                title={`Pokaż przypis ${node.id}`}
                                className={`mx-0.5 inline-flex -translate-y-1 cursor-pointer items-center justify-center rounded px-1 font-sans text-[0.7em] font-medium transition-colors ${
                                    isActive
                                        ? "bg-accent text-accent-foreground"
                                        : "bg-surface text-accent hover:bg-accent/15"
                                }`}
                            >
                                [{node.id}]
                            </button>
                        )
                    }
                }
            })}
        </>
    )
}
