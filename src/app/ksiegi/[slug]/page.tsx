import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BookReader } from "@/components/BookReader"
import { getBookMeta, getPublishedBooks, loadBookBySlug } from "@/lib/books"

export async function generateStaticParams() {
    return getPublishedBooks().map((book) => ({
        slug: book.slug,
    }))
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>
}): Promise<Metadata> {
    const { slug } = await params
    const meta = getBookMeta(slug)
    if (!meta) {
        return { title: "Nie znaleziono księgi" }
    }
    const pageTitle = `${meta.title} po polsku (${meta.version})`
    const pageDescription = `${meta.description} Pełny tekst księgi (${meta.chapterCount} rozdziałów) w polskim przekładzie z greckiej Septuaginty, ze wstępem, przypisami, PDF i źródłem LaTeX.`

    return {
        title: pageTitle,
        description: pageDescription,
        keywords: meta.keywords,
        alternates: {
            canonical: `/ksiegi/${meta.slug}`,
        },
        openGraph: {
            type: "article",
            locale: "pl_PL",
            url: `/ksiegi/${meta.slug}`,
            title: `${meta.title} — przekład z greki (${meta.version})`,
            description: pageDescription,
        },
        twitter: {
            card: "summary_large_image",
            title: `${meta.title} po polsku (${meta.version})`,
            description: pageDescription,
        },
    }
}

async function BookContent({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params
    const loaded = loadBookBySlug(slug)

    if (!loaded) {
        notFound()
    }

    return (
        <BookReader
            meta={loaded.meta}
            parsed={loaded.parsed}
            hasPdfDownload={loaded.hasPdfDownload}
        />
    )
}

export default function BookPage({
    params,
}: {
    params: Promise<{ slug: string }>
}) {
    return (
        <Suspense
            fallback={
                <div className="mx-auto max-w-[68ch] px-5 py-16 font-serif text-muted">
                    Wczytywanie księgi…
                </div>
            }
        >
            <BookContent params={params} />
        </Suspense>
    )
}
