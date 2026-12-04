import type { Metadata } from "next"
import { Geist, Geist_Mono, Literata } from "next/font/google"
import { SiteHeader } from "@/components/SiteHeader"
import { SiteFooter } from "@/components/SiteFooter"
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
    title: {
        default: "Apokryfy Septuaginty — otwarte wydania studyjne",
        template: "%s | Apokryfy Septuaginty",
    },
    description:
        "Niekanoniczne księgi Septuaginty w polskim przekładzie studyjnym z języka greckiego. Wydania do czytania online, w PDF oraz źródłach LaTeX.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="pl"
            data-scroll-behavior="smooth"
            className={`${geistSans.variable} ${geistMono.variable} ${literata.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-accent/15 selection:text-accent">
                <SiteHeader />
                <div className="flex-1 flex flex-col">{children}</div>
                <SiteFooter />
            </body>
        </html>
    )
}
