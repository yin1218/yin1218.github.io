import type { MetadataRoute } from 'next'
import { essays, essayAlternates, blogAlternates } from '@/data/essays'
import { publicLocales, localizePath } from '@/data/i18n'
import { publications } from '@/data/academicData'
import { publicationDetails } from '@/data/publicationDetails'
import { showAbout } from '@/data/siteFeatures'
import { absoluteUrl, languageAlternates, pageSEO } from './seo'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  // Include only real pages; omit lastModified rather than claiming every build changes the content.
  // Noindex pages are skipped in every language; each URL lists its language alternates.
  const paths = Object.values(pageSEO)
    .filter(
      (page) => (!('index' in page) || page.index !== false) && !page.path.startsWith('/blog')
    )
    .filter((page) => showAbout || page.path !== '/about')
    .map((page) => page.path as string)
  // Every publication has a detail page; only some of them have an entry in pageSEO.
  // Pages for work under review are noindex, so they are left out here as well.
  const underReview = new Set(
    publications.filter((p) => p.type === 'Under review').map((p) => p.id)
  )
  for (const { id } of publicationDetails) {
    if (underReview.has(id)) continue
    const path = `/publications/${id}`
    if (!paths.includes(path)) paths.push(path)
  }
  const pages = paths.flatMap((path) =>
    publicLocales.map((locale) => ({
      url: absoluteUrl(localizePath(path, locale)),
      alternates: { languages: languageAlternates(path) },
    }))
  )
  return [
    ...pages,
    ...publicLocales.flatMap((locale) => [
      {
        url: absoluteUrl(localizePath('/blog', locale)),
        alternates: { languages: blogAlternates },
      },
      ...essays(locale).map((post) => ({
        url: absoluteUrl(localizePath(`/blog/${post.slug}`, locale)),
        lastModified: post.date,
        alternates: { languages: essayAlternates(post.slug) },
      })),
    ]),
  ]
}
