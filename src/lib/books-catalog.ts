export const GITHUB_REPO_URL = "https://github.com/Hostek/apokryfy-septuaginty"

export const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : process.env.VERCEL_URL
          ? `https://${process.env.VERCEL_URL}`
          : "https://apokryfy-septuaginty.pl")

export interface BookMeta {
    slug: string
    title: string
    shortTitle: string
    greekTitle: string
    version: string
    subtitle: string
    description: string
    keywords?: string[]
    texFile: string
    pdfFileName: string
    status: "published" | "planned"
    chapterCount: number
    greekSourceNote: string
}

export const BOOKS_CATALOG: BookMeta[] = [
    {
        slug: "3-machabejska",
        title: "Trzecia Księga Machabejska",
        shortTitle: "3 Machabejska",
        greekTitle: "Μακκαβαίων Γʹ",
        version: "v1.0",
        subtitle: "Pismo międzytestamentalne • Przekład z języka greckiego",
        description:
            "Opowieść z czasów Ptolemeusza IV Filopatora o próbie wtargnięcia do Sanktuarium w Jerozolimie i ocaleniu Żydów aleksandryjskich na hipodromie.",
        keywords: [
            "3 Księga Machabejska",
            "3 księga machabejska po polsku",
            "Trzecia Księga Machabejska",
            "3 Mch",
            "Septuaginta po polsku",
            "apokryfy Septuaginty",
            "apokryfy Starego Testamentu",
        ],
        texFile: "3-machabejska.tex",
        pdfFileName: "3-machabejska-v1.0.pdf",
        status: "published",
        chapterCount: 7,
        greekSourceNote: "Septuaginta (tekst krytyczny wg A. Rahlfsa)",
    },
    {
        slug: "4-machabejska",
        title: "Czwarta Księga Machabejska",
        shortTitle: "4 Machabejska",
        greekTitle: "Μακκαβαίων Δʹ",
        version: "v1.0",
        subtitle: "Pismo międzytestamentalne • Przekład z języka greckiego",
        description:
            "Filozoficzno-retoryczny traktat o samowładności pobożnego rozumu nad namiętnościami, zilustrowany męczeństwem Eleazara oraz matki i siedmiu synów.",
        keywords: [
            "4 Księga Machabejska",
            "4 księga machabejska po polsku",
            "Czwarta Księga Machabejska",
            "4 Mch",
            "O samowładności rozumu",
            "Septuaginta po polsku",
            "apokryfy Septuaginty",
            "apokryfy Starego Testamentu",
        ],
        texFile: "4-machabejska.tex",
        pdfFileName: "4-machabejska-v1.0.pdf",
        status: "published",
        chapterCount: 18,
        greekSourceNote: "Septuaginta (tekst krytyczny wg A. Rahlfsa)",
    },
    {
        slug: "psalmy-salomona",
        title: "Psalmy Salomona",
        shortTitle: "Psalmy Salomona",
        greekTitle: "Ψαλμοὶ Σολομῶντος",
        version: "wkrótce",
        subtitle: "18 pieśni z I wieku przed Chr.",
        description:
            "Zbiór pieśni powstałych w cieniu zdobycia Jerozolimy przez Pompejusza, wyrażających oczekiwanie na Mesjasza z rodu Dawida.",
        texFile: "psalmy-salomona.tex",
        pdfFileName: "psalmy-salomona-v1.0.pdf",
        status: "planned",
        chapterCount: 18,
        greekSourceNote: "Septuaginta (Rahlfs)",
    },
    {
        slug: "modlitwa-manassesa",
        title: "Modlitwa Manassesa i Psalm 151",
        shortTitle: "Modlitwa Manassesa",
        greekTitle: "Προσευχὴ Μανασσῆ",
        version: "wkrótce",
        subtitle: "Krótkie teksty poetyckie z Od i Psałterza Septuaginty",
        description:
            "Słynna modlitwa pokutna króla judzkiego (Oda 12) oraz autobiograficzny psalm młodego Dawida.",
        texFile: "modlitwa-manassesa.tex",
        pdfFileName: "modlitwa-manassesa-v1.0.pdf",
        status: "planned",
        chapterCount: 2,
        greekSourceNote: "Septuaginta (Rahlfs)",
    },
]

export function getPublishedBooks(): BookMeta[] {
    return BOOKS_CATALOG.filter((b) => b.status === "published")
}

export function getPlannedBooks(): BookMeta[] {
    return BOOKS_CATALOG.filter((b) => b.status === "planned")
}

export function getBookMeta(slug: string): BookMeta | undefined {
    return BOOKS_CATALOG.find((b) => b.slug === slug)
}
