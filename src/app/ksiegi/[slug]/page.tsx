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
    return {
        title: `${meta.title} (${meta.version})`,
        description: meta.description,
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
