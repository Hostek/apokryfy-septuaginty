import fs from "node:fs"
import path from "node:path"
import { parseLatexBook, type ParsedBook } from "./tex-parser"

export const GITHUB_REPO_URL = "https://github.com/Hostek/apokryfy-septuaginty"

export interface BookMeta {
    slug: string
    title: string
    shortTitle: string
    greekTitle: string
    version: string
    subtitle: string
    description: string
    texFile: string
    pdfFileName: string
    status: "published" | "planned"
    chapterCount: number
    greekSourceNote: string
}

export const BOOKS_CATALOG: BookMeta[] = [
    {
        slug: "3-machabejska",
        title: "Trzecia Księga Machabejska",
        shortTitle: "3 Machabejska",
        greekTitle: "Μακκαβαίων Γʹ",
        version: "v1.0",
        subtitle: "Pismo międzytestamentalne • Przekład z języka greckiego",
        description:
            "Opowieść z czasów Ptolemeusza IV Filopatora o próbie wtargnięcia do Sanktuarium w Jerozolimie i ocaleniu Żydów aleksandryjskich na hipodromie.",
        texFile: "3-machabejska.tex",
        pdfFileName: "3-machabejska-v1.0.pdf",
        status: "published",
        chapterCount: 7,
        greekSourceNote: "Septuaginta (tekst krytyczny wg A. Rahlfsa)",
    },
    {
        slug: "4-machabejska",
        title: "Czwarta Księga Machabejska",
        shortTitle: "4 Machabejska",
        greekTitle: "Μακκαβαίων Δʹ",
        version: "wkrótce",
        subtitle:
            "Traktat filozoficzno-retoryczny o panowaniu rozumu nad namiętnościami",
        description:
            "Dialog między judaizmem a filozofią stoicką oparty na historii męczeństwa kapłana Eleazara oraz matki i siedmiu synów.",
        texFile: "4-machabejska.tex",
        pdfFileName: "4-machabejska-v1.0.pdf",
        status: "planned",
        chapterCount: 18,
        greekSourceNote: "Septuaginta (Rahlfs)",
    },
    {
        slug: "psalmy-salomona",
        title: "Psalmy Salomona",
        shortTitle: "Psalmy Salomona",
        greekTitle: "Ψαλμοὶ Σολομῶντος",
        version: "wkrótce",
        subtitle: "18 pieśni z I wieku przed Chr.",
        description:
            "Zbiór pieśni powstałych w cieniu zdobycia Jerozolimy przez Pompejusza, wyrażających oczekiwanie na Mesjasza z rodu Dawida.",
        texFile: "psalmy-salomona.tex",
        pdfFileName: "psalmy-salomona-v1.0.pdf",
        status: "planned",
        chapterCount: 18,
        greekSourceNote: "Septuaginta (Rahlfs)",
    },
    {
        slug: "modlitwa-manassesa",
        title: "Modlitwa Manassesa i Psalm 151",
        shortTitle: "Modlitwa Manassesa",
        greekTitle: "Προσευχὴ Μανασσῆ",
        version: "wkrótce",
        subtitle: "Krótkie teksty poetyckie z Od i Psałterza Septuaginty",
        description:
            "Słynna modlitwa pokutna króla judzkiego (Oda 12) oraz autobiograficzny psalm młodego Dawida.",
        texFile: "modlitwa-manassesa.tex",
        pdfFileName: "modlitwa-manassesa-v1.0.pdf",
        status: "planned",
        chapterCount: 2,
        greekSourceNote: "Septuaginta (Rahlfs)",
    },
]

export interface LoadedBook {
    meta: BookMeta
    parsed: ParsedBook
    hasPdfDownload: boolean
}

export function getPublishedBooks(): BookMeta[] {
    return BOOKS_CATALOG.filter((b) => b.status === "published")
}

export function getPlannedBooks(): BookMeta[] {
    return BOOKS_CATALOG.filter((b) => b.status === "planned")
}

export function getBookMeta(slug: string): BookMeta | undefined {
    return BOOKS_CATALOG.find((b) => b.slug === slug)
}

export function getTexAbsolutePath(texFile: string): string {
    return path.join(process.cwd(), "content", "tex", texFile)
}

export function loadBookBySlug(slug: string): LoadedBook | null {
    const meta = getBookMeta(slug)
    if (!meta || meta.status !== "published") {
        return null
    }

    const texPath = getTexAbsolutePath(meta.texFile)
    if (!fs.existsSync(texPath)) {
        return null
    }

    const rawTex = fs.readFileSync(texPath, "utf-8")
    const parsed = parseLatexBook(rawTex)

    const pdfPath = path.join(
        process.cwd(),
        "public",
        "downloads",
        meta.pdfFileName,
    )
    const hasPdfDownload = fs.existsSync(pdfPath)

    return {
        meta,
        parsed,
        hasPdfDownload,
    }
}
