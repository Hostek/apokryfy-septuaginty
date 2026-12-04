import fs from "node:fs"
import path from "node:path"
import { getBookMeta, type BookMeta } from "./books-catalog"
import { parseLatexBook, type ParsedBook } from "./tex-parser"

export * from "./books-catalog"

export interface LoadedBook {
    meta: BookMeta
    parsed: ParsedBook
    hasPdfDownload: boolean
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
