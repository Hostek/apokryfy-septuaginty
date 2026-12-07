import type { Metadata } from "next"
import Link from "next/link"
import { GITHUB_REPO_URL } from "@/lib/books"

export const metadata: Metadata = {
    title: "O projekcie",
    description:
        "Zasady powstawania przekładów studyjnych z greckiej Septuaginty, źródła Rahlfsa, rola AI oraz status kanoniczny apokryfów w perspektywie katolickiej.",
    alternates: {
        canonical: "/o-projekcie",
    },
}

export default function AboutPage() {
    return (
        <main className="mx-auto w-full max-w-[68ch] px-5 py-12 font-serif sm:px-6 sm:py-16">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                O projekcie
            </h1>

            <div className="mt-8 space-y-6 text-[17px] leading-[1.8] text-foreground/90">
                <section className="space-y-3">
                    <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-accent">
                        1. Po co powstała ta strona?
                    </h2>
                    <p>
                        Księgi takie jak{" "}
                        <Link
                            href="/ksiegi/3-machabejska"
                            className="underline decoration-border underline-offset-4 hover:text-accent"
                        >
                            3. Księga Machabejska
                        </Link>
                        ,{" "}
                        <Link
                            href="/ksiegi/4-machabejska"
                            className="underline decoration-border underline-offset-4 hover:text-accent"
                        >
                            4. Księga Machabejska
                        </Link>
                        , Psalmy Salomona czy 3. Księga Ezdrasza są w darmowym
                        polskim internecie niemal nieobecne albo krążą w postaci
                        starych, nieczytelnych tłumaczeń z języka angielskiego.
                        Ten projekt ma udostępnić je za darmo w czystej,
                        typograficznie zadbanej formie — zarówno do czytania na
                        ekranie, jak i do druku w PDF.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-accent">
                        2. Metodologia i rola AI
                    </h2>
                    <p>
                        Przekłady powstają bezpośrednio na podstawie greckiego
                        tekstu Septuaginty (wydanie krytyczne Alfreda Rahlfsa)
                        przy wykorzystaniu współczesnych modeli językowych AI
                        oraz ręcznej redakcji. Jedynym źródłem prawdy dla każdej
                        księgi jest jawny plik{" "}
                        <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-sm">
                            .tex
                        </code>{" "}
                        trzymany w repozytorium — ten sam, z którego powstaje
                        PDF i treść strony internetowej.
                    </p>
                    <p>
                        Każda publikacja nosi wyraźny numer wersji (np.{" "}
                        <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-sm">
                            v1.0
                        </code>
                        ). Teksty nie zastępują profesjonalnych przekładów
                        akademickich i w celach naukowych zalecamy sięgnięcie po
                        wydania ks. Remigiusza Popowskiego (Septuaginta,
                        Vocatio) lub prof. Michała Wojciechowskiego.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-accent">
                        3. Status kanoniczny
                    </h2>
                    <p>
                        Z perspektywy Kościoła katolickiego umieszczone tu pisma
                        należą do <strong>apokryfów Starego Testamentu</strong>{" "}
                        (nie są księgami natchnionymi ani częścią kanonu Pisma
                        Świętego). Stanowią jednak bezcenne świadectwo wiary,
                        literatury i duchowości judaizmu okresu
                        międzytestamentalnego, pomagając lepiej zrozumieć świat,
                        w którym narodził się Nowy Testament.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-accent">
                        4. Zgłaszanie poprawek
                    </h2>
                    <p>
                        Znalazłeś błąd językowy, niezręczne tłumaczenie z greki
                        albo literówkę? Cały kod strony i pliki źródłowe są
                        otwarte na GitHubie — możesz otworzyć zgłoszenie (Issue)
                        albo zaproponować zmianę (Pull Request).
                    </p>
                    <p className="font-sans text-sm">
                        <a
                            href={GITHUB_REPO_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center rounded-lg bg-accent px-4 py-2 font-medium text-accent-foreground transition-colors hover:bg-accent/90"
                        >
                            Repozytorium na GitHubie →
                        </a>
                    </p>
                </section>
            </div>
        </main>
    )
}
