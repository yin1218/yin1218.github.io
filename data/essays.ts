import { allBlogs, type Blog } from 'contentlayer/generated'
import { Locale, htmlLang, localizePath, publicLocales } from '@/data/i18n'
import { absoluteUrl, getPageSEO, siteTitle } from 'app/seo'

const published = allBlogs.filter((post) => !post.draft)
const seen = new Set<string>()
for (const post of allBlogs) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug))
    throw new Error(`Invalid blog slug: ${post.slug}`)
  const key = `${post.locale}/${post.slug}`
  if (seen.has(key)) throw new Error(`Duplicate blog post: ${key}`)
  seen.add(key)
}

export function essays(locale: Locale): Blog[] {
  return published
    .filter((post) => post.locale === locale)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
}
export function essay(slug: string, locale: Locale) {
  return essays(locale).find((post) => post.slug === slug)
}
/** Minutes to read a post, and the language it is written in (computed in contentlayer.config.ts). */
export function readingTime(post: Blog) {
  return post.readingTime as { minutes: number; cjk: number; words: number; lang: Locale }
}
/** `pageSections` entries for the posts with at least two h2 headings, keyed by un-prefixed path. */
export function essaySections(locale: Locale): Record<string, { id: string; title: string }[]> {
  return Object.fromEntries(
    essays(locale)
      .filter((post) => post.toc.length >= 2)
      .map((post) => [`/blog/${post.slug}`, post.toc])
  )
}
export function essayAlternates(slug: string) {
  const en = essay(slug, 'en')
  const zh = publicLocales.includes('zh') && essay(slug, 'zh')
  const path = `/blog/${slug}`
  return {
    ...(en && { en: absoluteUrl(path), 'x-default': absoluteUrl(path) }),
    ...(zh && { [htmlLang.zh]: absoluteUrl(localizePath(path, 'zh')) }),
  }
}
export const blogAlternates = {
  en: absoluteUrl('/blog'),
  ...(publicLocales.includes('zh') && { [htmlLang.zh]: absoluteUrl('/zh/blog') }),
  'x-default': absoluteUrl('/blog'),
}
const escapeXml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
export function feedPath(locale: Locale) {
  return localizePath('/feed.xml', locale)
}
export function essayFeed(locale: Locale) {
  const seo = getPageSEO(locale)
  const posts = essays(locale)
  const items = posts.map((post) => {
    const link = absoluteUrl(localizePath(`/blog/${post.slug}`, locale))
    return `<item><title>${escapeXml(post.title)}</title><link>${escapeXml(link)}</link><guid isPermaLink="true">${escapeXml(link)}</guid><description>${escapeXml(post.summary)}</description><pubDate>${new Date(post.date).toUTCString()}</pubDate></item>`
  })
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escapeXml(`${siteTitle[locale]} · ${seo.blog.title}`)}</title><link>${absoluteUrl(localizePath('/blog', locale))}</link><description>${escapeXml(seo.blog.description)}</description><language>${htmlLang[locale]}</language>${posts.length ? `<lastBuildDate>${new Date(posts[0].date).toUTCString()}</lastBuildDate>` : ''}<atom:link href="${absoluteUrl(feedPath(locale))}" rel="self" type="application/rss+xml" />${items.join('')}</channel></rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
