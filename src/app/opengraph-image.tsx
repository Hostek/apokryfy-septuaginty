import { OG_IMAGE_SIZE, renderOgBookCover } from "@/lib/og-card"

export const alt = "Apokryfy Septuaginty — otwarte wydania studyjne po polsku"
export const size = OG_IMAGE_SIZE
export const contentType = "image/png"

export default async function Image() {
    return renderOgBookCover({
        kicker: "Pisma międzytestamentalne • LXX → PL",
        title: "Apokryfy Septuaginty po polsku",
        greekTitle: "Ἡ Παλαιὰ Διαθήκη κατὰ τοὺς Ἑβδομήκοντα",
        subtitle:
            "Otwarty zbiór studyjnych przekładów niekanonicznych ksiąg greckiej Biblii wraz ze wstępem i przypisami.",
        footerLeft: "Online • PDF • Źródła LaTeX",
        footerRight: "apokryfy-septuaginty",
    })
}
