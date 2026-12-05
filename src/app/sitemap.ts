import type { MetadataRoute } from "next"
import { cacheLife } from "next/cache"
import { getPublishedBooks, SITE_URL } from "@/lib/books-catalog"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    "use cache"
    cacheLife("max")

    const now = new Date()
    const books = getPublishedBooks().map((book) => ({
        url: `${SITE_URL}/ksiegi/${book.slug}`,
        lastModified: now,
        changeFrequency: "monthly" as const,
        priority: 0.9,
    }))

    return [
        {
            url: SITE_URL,
            lastModified: now,
            changeFrequency: "weekly",
            priority: 1,
        },
        {
            url: `${SITE_URL}/o-projekcie`,
            lastModified: now,
            changeFrequency: "monthly",
            priority: 0.7,
        },
        ...books,
    ]
}
