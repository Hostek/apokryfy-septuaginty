import Link from "next/link"
import { GITHUB_REPO_URL } from "@/lib/books"

export function SiteFooter() {
    return (
        <footer className="border-t border-border/80 bg-surface/50 text-xs text-muted">
            <div className="mx-auto flex max-w-4xl flex-col gap-3 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                <div className="space-y-1">
                    <p className="font-medium text-foreground/80">
                        Apokryfy Septuaginty — otwarte wydania studyjne
                    </p>
                    <p>
                        Przekłady robocze z greki wspomagane przez AI. Do celów
                        naukowych polecamy wydania ks. R. Popowskiego i prof. M.
                        Wojciechowskiego.
                    </p>
                </div>

                <div className="flex shrink-0 items-center gap-4">
                    <Link
                        href="/o-projekcie"
                        className="underline decoration-border underline-offset-4 hover:text-foreground"
                    >
                        Metodologia
                    </Link>
                    <a
                        href={`${GITHUB_REPO_URL}/issues`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-border underline-offset-4 hover:text-foreground"
                    >
                        Zgłoś poprawkę
                    </a>
                </div>
            </div>
        </footer>
    )
}
