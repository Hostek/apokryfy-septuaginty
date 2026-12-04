export type InlineNode =
    | { type: "text"; text: string }
    | { type: "italic"; children: InlineNode[] }
    | { type: "bold"; children: InlineNode[] }
    | { type: "greek"; text: string }
    | { type: "verse"; number: number }
    | { type: "footnote"; id: number; children: InlineNode[] }

export type IntroBlock =
    | { type: "paragraph"; content: InlineNode[] }
    | {
          type: "list"
          ordered: boolean
          items: IntroBlock[][]
      }

export interface IntroSection {
    id: string
    title: string
    blocks: IntroBlock[]
}

export interface ChapterData {
    number: number
    paragraphs: InlineNode[][]
}

export interface FootnoteEntry {
    id: number
    chapterNumber: number | null
    verseNumber: number | null
    content: InlineNode[]
}

export interface ParsedBook {
    introSections: IntroSection[]
    chapters: ChapterData[]
    footnotes: FootnoteEntry[]
}

function stripLatexComments(source: string): string {
    return source
        .split(/\r?\n/)
        .map((line) => {
            let escaped = false
            for (let i = 0; i < line.length; i++) {
                const ch = line[i]
                if (escaped) {
                    escaped = false
                    continue
                }
                if (ch === "\\") {
                    escaped = true
                    continue
                }
                if (ch === "%") {
                    return line.slice(0, i)
                }
            }
            return line
        })
        .join("\n")
}

function readBracedArg(
    text: string,
    openBraceIdx: number,
): { value: string; nextIdx: number } | null {
    if (text[openBraceIdx] !== "{") return null
    let depth = 0
    let escaped = false
    for (let i = openBraceIdx; i < text.length; i++) {
        const ch = text[i]
        if (escaped) {
            escaped = false
            continue
        }
        if (ch === "\\") {
            escaped = true
            continue
        }
        if (ch === "{") {
            depth++
        } else if (ch === "}") {
            depth--
            if (depth === 0) {
                return {
                    value: text.slice(openBraceIdx + 1, i),
                    nextIdx: i + 1,
                }
            }
        }
    }
    return null
}

function slugifyPolish(title: string): string {
    const map: Record<string, string> = {
        ą: "a",
        ć: "c",
        ę: "e",
        ł: "l",
        ń: "n",
        ó: "o",
        ś: "s",
        ź: "z",
        ż: "z",
    }
    return title
        .toLowerCase()
        .replace(/[ąćęłńóśźż]/g, (c) => map[c] ?? c)
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
}

function cleanPlainLatexText(raw: string): string {
    return raw
        .replace(/\\,/g, "\u2009")
        .replace(/~/g, "\u00A0")
        .replace(/---/g, "—")
        .replace(/--/g, "–")
        .replace(/\\&/g, "&")
        .replace(/\\%/g, "%")
        .replace(/\\_/g, "_")
        .replace(/\\\$/g, "$")
        .replace(/\\\\/g, " ")
        .replace(/\\noindent\b/g, "")
        .replace(/[ \t]*\n[ \t]*/g, " ")
        .replace(/ {2,}/g, " ")
}

interface ParseContext {
    footnotes: FootnoteEntry[]
    currentChapter: number | null
    currentVerse: number | null
}

function parseInline(raw: string, ctx: ParseContext): InlineNode[] {
    const nodes: InlineNode[] = []
    let buffer = ""
    let i = 0

    const flushBuffer = () => {
        if (!buffer) return
        const cleaned = cleanPlainLatexText(buffer)
        if (cleaned) {
            const last = nodes[nodes.length - 1]
            if (last && last.type === "text") {
                last.text += cleaned
            } else {
                nodes.push({ type: "text", text: cleaned })
            }
        }
        buffer = ""
    }

    while (i < raw.length) {
        if (raw[i] !== "\\") {
            buffer += raw[i]
            i++
            continue
        }

        const rest = raw.slice(i)

        if (rest.startsWith("\\noindent")) {
            i += "\\noindent".length
            continue
        }

        if (
            rest.startsWith("\\,") ||
            rest.startsWith("\\&") ||
            rest.startsWith("\\%") ||
            rest.startsWith("\\_") ||
            rest.startsWith("\\$") ||
            rest.startsWith("\\\\")
        ) {
            buffer += raw.slice(i, i + 2)
            i += 2
            continue
        }

        const cmdMatch = rest.match(/^\\([a-zA-Z]+)\*?/)
        if (!cmdMatch) {
            buffer += raw[i]
            i++
            continue
        }

        const cmdName = cmdMatch[1]
        let afterCmd = i + cmdMatch[0].length
        while (afterCmd < raw.length && /[ \t]/.test(raw[afterCmd])) {
            afterCmd++
        }

        if (raw[afterCmd] !== "{") {
            i = afterCmd
            continue
        }

        const arg = readBracedArg(raw, afterCmd)
        if (!arg) {
            buffer += raw[i]
            i++
            continue
        }

        if (cmdName === "w") {
            flushBuffer()
            const verseNum = Number.parseInt(arg.value.trim(), 10)
            if (!Number.isNaN(verseNum)) {
                ctx.currentVerse = verseNum
                nodes.push({ type: "verse", number: verseNum })
            }
            i = arg.nextIdx
            continue
        }

        if (cmdName === "emph" || cmdName === "textit") {
            flushBuffer()
            nodes.push({
                type: "italic",
                children: parseInline(arg.value, ctx),
            })
            i = arg.nextIdx
            continue
        }

        if (cmdName === "textbf") {
            flushBuffer()
            nodes.push({
                type: "bold",
                children: parseInline(arg.value, ctx),
            })
            i = arg.nextIdx
            continue
        }

        if (cmdName === "textgreek") {
            flushBuffer()
            nodes.push({
                type: "greek",
                text: cleanPlainLatexText(arg.value),
            })
            i = arg.nextIdx
            continue
        }

        if (cmdName === "footnote") {
            flushBuffer()
            const id = ctx.footnotes.length + 1
            const children = parseInline(arg.value, ctx)
            ctx.footnotes.push({
                id,
                chapterNumber: ctx.currentChapter,
                verseNumber: ctx.currentVerse,
                content: children,
            })
            nodes.push({
                type: "footnote",
                id,
                children,
            })
            i = arg.nextIdx
            continue
        }

        flushBuffer()
        nodes.push(...parseInline(arg.value, ctx))
        i = arg.nextIdx
    }

    flushBuffer()
    return trimEdgeSpaces(nodes)
}

function trimEdgeSpaces(nodes: InlineNode[]): InlineNode[] {
    const out = [...nodes]
    if (out.length > 0 && out[0].type === "text") {
        out[0] = { ...out[0], text: out[0].text.replace(/^\s+/, "") }
        if (!out[0].text) out.shift()
    }
    if (out.length > 0) {
        const last = out[out.length - 1]
        if (last.type === "text") {
            const trimmed = last.text.replace(/\s+$/, "")
            if (!trimmed) {
                out.pop()
            } else {
                out[out.length - 1] = { ...last, text: trimmed }
            }
        }
    }
    return out
}

function findMatchingEndEnv(
    source: string,
    startAfterBegin: number,
    envName: "itemize" | "enumerate",
): { inner: string; nextIdx: number } | null {
    const beginTag = `\\begin{${envName}}`
    const endTag = `\\end{${envName}}`
    let depth = 1
    let pos = startAfterBegin

    while (pos < source.length) {
        const nextBegin = source.indexOf(beginTag, pos)
        const nextEnd = source.indexOf(endTag, pos)
        if (nextEnd === -1) return null

        if (nextBegin !== -1 && nextBegin < nextEnd) {
            depth++
            pos = nextBegin + beginTag.length
        } else {
            depth--
            if (depth === 0) {
                return {
                    inner: source.slice(startAfterBegin, nextEnd),
                    nextIdx: nextEnd + endTag.length,
                }
            }
            pos = nextEnd + endTag.length
        }
    }
    return null
}

function splitTopLevelListItems(listBody: string): string[] {
    const items: string[] = []
    let depth = 0
    let pos = 0
    let currentStart = -1

    while (pos < listBody.length) {
        const rest = listBody.slice(pos)

        if (
            rest.startsWith("\\begin{itemize}") ||
            rest.startsWith("\\begin{enumerate}")
        ) {
            depth++
            pos += rest.startsWith("\\begin{itemize}")
                ? "\\begin{itemize}".length
                : "\\begin{enumerate}".length
            continue
        }

        if (
            rest.startsWith("\\end{itemize}") ||
            rest.startsWith("\\end{enumerate}")
        ) {
            depth = Math.max(0, depth - 1)
            pos += rest.startsWith("\\end{itemize}")
                ? "\\end{itemize}".length
                : "\\end{enumerate}".length
            continue
        }

        if (depth === 0 && /^\\item(?![a-zA-Z])/.test(rest)) {
            if (currentStart !== -1) {
                items.push(listBody.slice(currentStart, pos))
            }
            pos += "\\item".length
            currentStart = pos
            continue
        }

        pos++
    }

    if (currentStart !== -1) {
        items.push(listBody.slice(currentStart))
    }

    return items
}

function parseIntroBlocks(raw: string, ctx: ParseContext): IntroBlock[] {
    const blocks: IntroBlock[] = []
    let pos = 0

    const pushParagraphChunk = (chunk: string) => {
        const paragraphs = chunk
            .replace(/\\noindent\b/g, "")
            .split(/\r?\n\s*\r?\n/)
            .map((p) => p.trim())
            .filter(Boolean)

        for (const p of paragraphs) {
            const content = parseInline(p, ctx)
            if (content.length > 0) {
                blocks.push({ type: "paragraph", content })
            }
        }
    }

    while (pos < raw.length) {
        const itemizeIdx = raw.indexOf("\\begin{itemize}", pos)
        const enumIdx = raw.indexOf("\\begin{enumerate}", pos)

        let nextIdx = -1
        let envName: "itemize" | "enumerate" | null = null

        if (itemizeIdx !== -1 && (enumIdx === -1 || itemizeIdx < enumIdx)) {
            nextIdx = itemizeIdx
            envName = "itemize"
        } else if (enumIdx !== -1) {
            nextIdx = enumIdx
            envName = "enumerate"
        }

        if (nextIdx === -1 || !envName) {
            pushParagraphChunk(raw.slice(pos))
            break
        }

        pushParagraphChunk(raw.slice(pos, nextIdx))

        const beginTag = `\\begin{${envName}}`
        const matched = findMatchingEndEnv(
            raw,
            nextIdx + beginTag.length,
            envName,
        )

        if (!matched) {
            pushParagraphChunk(raw.slice(nextIdx))
            break
        }

        const rawItems = splitTopLevelListItems(matched.inner)
        const parsedItems = rawItems.map((itemText) =>
            parseIntroBlocks(itemText, ctx),
        )
        blocks.push({
            type: "list",
            ordered: envName === "enumerate",
            items: parsedItems,
        })

        pos = matched.nextIdx
    }

    return blocks
}

export function parseLatexBook(rawTex: string): ParsedBook {
    const cleanTex = stripLatexComments(rawTex)

    const docStart = cleanTex.indexOf("\\begin{document}")
    const docEnd = cleanTex.lastIndexOf("\\end{document}")
    let body =
        docStart !== -1
            ? cleanTex.slice(
                  docStart + "\\begin{document}".length,
                  docEnd !== -1 ? docEnd : cleanTex.length,
              )
            : cleanTex

    body = body
        .replace(/\\begin\{titlepage\}[\s\S]*?\\end\{titlepage\}/g, "")
        .replace(/\\markboth\{[^}]*\}\{[^}]*\}/g, "")
        .replace(/\\clearpage\b/g, "")

    const firstChapterIdx = body.search(/\\rozdzial\{/)
    const introPart =
        firstChapterIdx !== -1 ? body.slice(0, firstChapterIdx) : body
    const chaptersPart =
        firstChapterIdx !== -1 ? body.slice(firstChapterIdx) : ""

    const cleanIntro = introPart
        .replace(/\\begin\{center\}[\s\S]*?\\end\{center\}/g, "")
        .replace(/\\section\*\{[^}]*\}/g, "")

    const ctx: ParseContext = {
        footnotes: [],
        currentChapter: null,
        currentVerse: null,
    }

    const introSections: IntroSection[] = []
    const subsectionRegex = /\\subsection\*\{([^}]*)\}/g
    const matches = Array.from(cleanIntro.matchAll(subsectionRegex))

    if (matches.length === 0) {
        const blocks = parseIntroBlocks(cleanIntro, ctx)
        if (blocks.length > 0) {
            introSections.push({
                id: "wstep",
                title: "Wstęp",
                blocks,
            })
        }
    } else {
        for (let i = 0; i < matches.length; i++) {
            const match = matches[i]
            const title = cleanPlainLatexText(match[1]).trim()
            const start = (match.index ?? 0) + match[0].length
            const end =
                i + 1 < matches.length
                    ? (matches[i + 1].index ?? cleanIntro.length)
                    : cleanIntro.length
            const sectionBody = cleanIntro.slice(start, end)
            introSections.push({
                id: slugifyPolish(title) || `sekcja-${i + 1}`,
                title,
                blocks: parseIntroBlocks(sectionBody, ctx),
            })
        }
    }

    const chapters: ChapterData[] = []
    const chapterRegex = /\\rozdzial\{(\d+)\}/g
    const chapterMatches = Array.from(chaptersPart.matchAll(chapterRegex))

    for (let i = 0; i < chapterMatches.length; i++) {
        const match = chapterMatches[i]
        const chapterNumber = Number.parseInt(match[1], 10)
        const start = (match.index ?? 0) + match[0].length
        const end =
            i + 1 < chapterMatches.length
                ? (chapterMatches[i + 1].index ?? chaptersPart.length)
                : chaptersPart.length

        const rawChapter = chaptersPart
            .slice(start, end)
            .replace(/\\noindent\b/g, "")

        ctx.currentChapter = chapterNumber
        ctx.currentVerse = null

        const rawParagraphs = rawChapter
            .split(/\r?\n\s*\r?\n/)
            .map((p) => p.trim())
            .filter(Boolean)

        const paragraphs = rawParagraphs
            .map((p) => parseInline(p, ctx))
            .filter((nodes) => nodes.length > 0)

        chapters.push({
            number: chapterNumber,
            paragraphs,
        })
    }

    return {
        introSections,
        chapters,
        footnotes: ctx.footnotes,
    }
}
