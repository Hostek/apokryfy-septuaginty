import { getBookMeta, getPublishedBooks } from "@/lib/books-catalog"
import { OG_IMAGE_SIZE, renderOgBookCover } from "@/lib/og-card"

export const alt = "Apokryfy Septuaginty — okładka wydania"
export const size = OG_IMAGE_SIZE
export const contentType = "image/png"

export async function generateStaticParams() {
    return getPublishedBooks().map((book) => ({
        slug: book.slug,
    }))
}

export default async function Image({
    params,
}: {
    params: Promise<{ slug: string }>
}) {
    const { slug } = await params
    const meta = getBookMeta(slug)

    if (!meta) {
        return renderOgBookCover({
            kicker: "Apokryfy Septuaginty",
            title: "Nie znaleziono księgi",
            subtitle: "Otwarte wydania studyjne z języka greckiego",
            footerLeft: "LXX → PL",
            footerRight: "apokryfy-septuaginty",
        })
    }

    return renderOgBookCover({
        kicker: `Apokryfy Septuaginty • ${meta.version}`,
        title: meta.title,
        greekTitle: meta.greekTitle,
        subtitle:
            "Przekład studyjny z języka greckiego wraz ze wstępem i przypisami",
        footerLeft: `${meta.chapterCount} rozdziałów • Online, PDF, LaTeX`,
        footerRight: meta.greekSourceNote,
    })
}
