import type { Metadata } from "next"
import Link from "next/link"
import {
    getPlannedBooks,
    getPublishedBooks,
    GITHUB_REPO_URL,
} from "@/lib/books"

export const metadata: Metadata = {
    alternates: {
        canonical: "/",
    },
}

export default function HomePage() {
    const published = getPublishedBooks()
    const planned = getPlannedBooks()

    const plannedGridCols =
        planned.length === 1
            ? "sm:grid-cols-1"
            : planned.length === 2
              ? "sm:grid-cols-2"
              : "sm:grid-cols-3"

    return (
        <main className="mx-auto w-full max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
            {/* Hero */}
            <section className="max-w-2xl space-y-5">
                <p className="font-mono text-xs uppercase tracking-widest text-accent">
                    Pisma międzytestamentalne • LXX → PL
                </p>
                <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl">
                    Apokryfy Septuaginty po polsku
                </h1>
                <p className="font-serif text-lg leading-relaxed text-foreground/85">
                    Otwarty zbiór studyjnych przekładów niekanonicznych ksiąg
                    greckiej Biblii (Septuaginty), których nie znajdziemy w
                    klasycznej Biblii katolickiej. Czyste wydania do czytania na
                    ekranie, w PDF-ie oraz w kodzie źródłowym LaTeX.
                </p>

                <div className="rounded-xl border border-border bg-surface/65 p-4 text-sm leading-relaxed text-muted">
                    <strong className="font-semibold text-foreground">
                        Nota metodologiczna:
                    </strong>{" "}
                    Teksty powstają jako przekłady robocze bezpośrednio z języka
                    greckiego (wydanie krytyczne Rahlfsa) przy wsparciu modeli
                    AI oraz redakcji językowej. Mają charakter pomocniczy i
                    lekturowy — przy cytowaniach naukowych odsyłamy do
                    przekładów ks. Remigiusza Popowskiego i prof. Michała
                    Wojciechowskiego.
                </div>
            </section>

            {/* Dostępne księgi */}
            <section className="mt-14">
                <div className="mb-5 flex items-baseline justify-between border-b border-border pb-3">
                    <h2 className="font-serif text-2xl font-bold">
                        Dostępne wydania
                    </h2>
                    <span className="font-mono text-xs text-muted">
                        {published.length}{" "}
                        {published.length === 1
                            ? "księga"
                            : published.length < 5
                              ? "księgi"
                              : "ksiąg"}
                    </span>
                </div>

                <div className="grid gap-5">
                    {published.map((book) => (
                        <article
                            key={book.slug}
                            className="group rounded-xl border border-border bg-card p-6 transition-colors hover:border-accent/40"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                    <span className="rounded-full bg-accent/10 px-2.5 py-0.5 font-mono text-xs font-medium text-accent">
                                        {book.version}
                                    </span>
                                    <span className="text-xs text-muted">
                                        {book.chapterCount} rozdziałów • Wstęp i
                                        przypisy
                                    </span>
                                </div>
                                <span
                                    lang="el"
                                    className="font-serif text-sm text-muted"
                                >
                                    {book.greekTitle}
                                </span>
                            </div>

                            <h3 className="mt-3 font-serif text-2xl font-bold tracking-tight">
                                <Link
                                    href={`/ksiegi/${book.slug}`}
                                    className="transition-colors group-hover:text-accent"
                                >
                                    {book.title}
                                </Link>
                            </h3>

                            <p className="mt-2 font-serif text-base leading-relaxed text-foreground/80">
                                {book.description}
                            </p>

                            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
                                <Link
                                    href={`/ksiegi/${book.slug}`}
                                    className="rounded-lg bg-accent px-4 py-2 font-medium text-accent-foreground transition-colors hover:bg-accent/90"
                                >
                                    Czytaj księgę →
                                </Link>
                                <a
                                    href={`/ksiegi/${book.slug}/tex`}
                                    className="rounded-lg border border-border px-3.5 py-2 font-medium text-foreground transition-colors hover:bg-surface"
                                >
                                    Źródło (.tex)
                                </a>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            {/* Zapowiedzi */}
            {planned.length > 0 && (
                <section className="mt-14">
                    <div className="mb-5 flex items-baseline justify-between border-b border-border pb-3">
                        <h2 className="font-serif text-xl font-bold text-foreground/90">
                            Kolejne teksty w planach
                        </h2>
                        <a
                            href={GITHUB_REPO_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-muted underline underline-offset-4 hover:text-foreground"
                        >
                            Śledź postępy na GitHubie
                        </a>
                    </div>

                    <div className={`grid gap-4 ${plannedGridCols}`}>
                        {planned.map((book) => (
                            <div
                                key={book.slug}
                                className="rounded-xl border border-dashed border-border bg-surface/30 p-5"
                            >
                                <div className="flex items-center justify-between gap-2 text-xs text-muted">
                                    <span className="font-mono uppercase">
                                        {book.version}
                                    </span>
                                    <span lang="el" className="font-serif">
                                        {book.greekTitle}
                                    </span>
                                </div>
                                <h3 className="mt-2 font-serif text-lg font-semibold">
                                    {book.title}
                                </h3>
                                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                                    {book.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </main>
    )
}
