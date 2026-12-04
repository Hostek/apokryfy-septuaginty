"use client"

import type { InlineNode } from "@/lib/tex-parser"

interface InlineTextProps {
    nodes: InlineNode[]
    chapterNumber?: number
    showVerses?: boolean
    activeFootnoteId?: number | null
    onToggleFootnote?: (id: number) => void
    nightMode?: boolean
}

export function InlineText({
    nodes,
    chapterNumber,
    showVerses = true,
    activeFootnoteId,
    onToggleFootnote,
    nightMode = false,
}: InlineTextProps) {
    return (
        <>
            {nodes.map((node, idx) => {
                switch (node.type) {
                    case "text":
                        return <span key={idx}>{node.text}</span>

                    case "italic":
                        return (
                            <em key={idx} className="italic">
                                <InlineText
                                    nodes={node.children}
                                    chapterNumber={chapterNumber}
                                    showVerses={showVerses}
                                    activeFootnoteId={activeFootnoteId}
                                    onToggleFootnote={onToggleFootnote}
                                    nightMode={nightMode}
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
                                    nightMode={nightMode}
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

                    case "verse":
                        if (!showVerses) return null
                        return (
                            <sup
                                key={idx}
                                id={
                                    chapterNumber
                                        ? `w-${chapterNumber}-${node.number}`
                                        : undefined
                                }
                                className={`mr-1 select-none font-sans text-[0.72em] font-semibold tracking-tight ${
                                    nightMode
                                        ? "text-amber-300/80"
                                        : "text-accent"
                                }`}
                            >
                                {node.number}
                            </sup>
                        )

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
                                        ? nightMode
                                            ? "bg-amber-300/25 text-amber-200"
                                            : "bg-accent text-white"
                                        : nightMode
                                          ? "bg-white/10 text-stone-300 hover:bg-white/20"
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
