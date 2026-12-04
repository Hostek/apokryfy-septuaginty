import fs from "node:fs"
import { NextResponse } from "next/server"
import { getBookMeta, getTexAbsolutePath } from "@/lib/books"

export async function GET(
    _request: Request,
    context: { params: Promise<{ slug: string }> },
) {
    const { slug } = await context.params
    const meta = getBookMeta(slug)

    if (!meta || meta.status !== "published") {
        return new NextResponse("Nie znaleziono źródła LaTeX.", { status: 404 })
    }

    const filePath = getTexAbsolutePath(meta.texFile)
    if (!fs.existsSync(filePath)) {
        return new NextResponse("Brak pliku źródłowego .tex.", { status: 404 })
    }

    const texContent = fs.readFileSync(filePath, "utf-8")

    return new NextResponse(texContent, {
        status: 200,
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Content-Disposition": `attachment; filename="${meta.slug}-${meta.version}.tex"`,
        },
    })
}
