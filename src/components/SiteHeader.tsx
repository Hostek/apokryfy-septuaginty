import Link from "next/link"
import { GITHUB_REPO_URL } from "@/lib/books"

export function SiteHeader() {
    return (
        <header className="border-b border-border/80 bg-background/95 backdrop-blur-sm">
            <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4 sm:px-8">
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

                <nav className="flex items-center gap-5 text-sm text-muted">
                    <Link
                        href="/ksiegi/3-machabejska"
                        className="transition-colors hover:text-foreground"
                    >
                        3 Machabejska
                    </Link>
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
                        className="hidden transition-colors hover:text-foreground sm:inline"
                    >
                        GitHub
                    </a>
                </nav>
            </div>
        </header>
    )
}
