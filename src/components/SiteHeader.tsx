import Link from "next/link"
import { getPublishedBooks, GITHUB_REPO_URL } from "@/lib/books-catalog"
import { ThemeSwitcher } from "./ThemeSwitcher"

export function SiteHeader() {
    const publishedBooks = getPublishedBooks()

    return (
        <header className="border-b border-border/80 bg-background/95 backdrop-blur-sm">
            <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-5 py-4 sm:px-8">
                <Link
                    href="/"
                    className="group flex items-baseline gap-2.5 text-foreground transition-colors hover:text-accent"
                >
                    <span className="font-serif text-lg font-semibold tracking-tight sm:text-xl">
                        Apokryfy Septuaginty
                    </span>
                    <span className="hidden font-mono text-[11px] text-muted sm:inline">
                        LXX → PL
                    </span>
                </Link>

                <div className="flex flex-wrap items-center gap-3 sm:gap-5">
                    <nav className="flex flex-wrap items-center gap-3.5 text-sm text-muted sm:gap-5">
                        {publishedBooks.map((book) => (
                            <Link
                                key={book.slug}
                                href={`/ksiegi/${book.slug}`}
                                className="transition-colors hover:text-foreground"
                            >
                                {book.shortTitle}
                            </Link>
                        ))}
                        <Link
                            href="/o-projekcie"
                            className="transition-colors hover:text-foreground"
                        >
                            O projekcie
                        </Link>
                        <a
                            href={GITHUB_REPO_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hidden transition-colors hover:text-foreground md:inline"
                        >
                            GitHub
                        </a>
                    </nav>

                    <ThemeSwitcher />
                </div>
            </div>
        </header>
    )
}
