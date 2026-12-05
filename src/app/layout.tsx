import type { Metadata } from "next"
import { Geist, Geist_Mono, Literata } from "next/font/google"
import { SiteHeader } from "@/components/SiteHeader"
import { SiteFooter } from "@/components/SiteFooter"
import { SITE_URL } from "@/lib/books-catalog"
import "./globals.css"

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin", "latin-ext"],
})

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin", "latin-ext"],
})

const literata = Literata({
    variable: "--font-literata",
    subsets: ["latin", "latin-ext", "greek", "greek-ext"],
    style: ["normal", "italic"],
    display: "swap",
})

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
        default: "Apokryfy Septuaginty — otwarte wydania studyjne po polsku",
        template: "%s | Apokryfy Septuaginty",
    },
    description:
        "Niekanoniczne księgi Septuaginty w polskim przekładzie studyjnym z języka greckiego (3 i 4 Księga Machabejska, Psalmy Salomona). Czytaj online, pobierz PDF lub źródła LaTeX.",
    keywords: [
        "apokryfy Septuaginty",
        "Septuaginta po polsku",
        "3 Księga Machabejska",
        "4 Księga Machabejska",
        "Psalmy Salomona",
        "apokryfy Starego Testamentu",
        "pisma międzytestamentalne",
    ],
    openGraph: {
        type: "website",
        locale: "pl_PL",
        siteName: "Apokryfy Septuaginty",
        title: "Apokryfy Septuaginty — otwarte wydania studyjne po polsku",
        description:
            "Niekanoniczne księgi Septuaginty w polskim przekładzie studyjnym z języka greckiego. Wydania do czytania online, w PDF oraz źródłach LaTeX.",
    },
    twitter: {
        card: "summary_large_image",
        title: "Apokryfy Septuaginty — otwarte wydania studyjne po polsku",
        description:
            "Niekanoniczne księgi Septuaginty w polskim przekładzie studyjnym z języka greckiego. Online, PDF i LaTeX.",
    },
    robots: {
        index: true,
        follow: true,
    },
}

const THEME_INIT_SCRIPT = `(function(){try{var raw=localStorage.getItem("apokryfy-reader-prefs-v1")||"";var t=raw.split("|")[0];var r=t==="night"?"night":t==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"night":"paper"):"paper";document.documentElement.setAttribute("data-theme",r);document.documentElement.style.colorScheme=r==="night"?"dark":"light";}catch(e){}})();`

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="pl"
            data-theme="paper"
            data-scroll-behavior="smooth"
            suppressHydrationWarning
            className={`${geistSans.variable} ${geistMono.variable} ${literata.variable} h-full antialiased`}
        >
            <head>
                <script
                    dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
                />
            </head>
            <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-accent/20 selection:text-accent">
                <SiteHeader />
                <div className="flex-1 flex flex-col">{children}</div>
                <SiteFooter />
            </body>
        </html>
    )
}
