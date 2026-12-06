import { MDXLayoutRenderer } from 'pliny/mdx-components'
import { components } from '@/components/MDXComponents'
import type { Blog } from 'contentlayer/generated'
import StructuredData from '@/components/StructuredData'
import { absoluteUrl } from 'app/seo'
import { htmlLang, localizePath } from '@/data/i18n'
import { dictionary } from '@/data/dictionary'
import { essaySections, feedPath, readingTime } from '@/data/essays'
import EssayShare from '@/components/EssayShare'

export default function EssayPage({ post }: { post: Blog }) {
  const url = absoluteUrl(localizePath(`/blog/${post.slug}`, post.locale))
  const sections = essaySections(post.locale)[`/blog/${post.slug}`]
  const label = dictionary[post.locale].onThisPage
  // Below the desktop breakpoint the sidebar, and its section list, is behind the menu.
  const EssayToc = () =>
    sections ? (
      <nav aria-label={label} className="essay-toc">
        <p className="eyebrow">{label}</p>
        <ol>
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`}>{section.title}</a>
            </li>
          ))}
        </ol>
      </nav>
    ) : null
  // Labels follow the site language (the locale), whatever language the post is written in.
  const reading = readingTime(post)
  const t = dictionary[post.locale].essay
  const EssayReadingTime = () => (
    <span lang={htmlLang[post.locale]}>{t.readingTime(reading.minutes)}</span>
  )
  const EssayMeta = () => (
    <p className="essay-meta">
      <EssayReadingTime />
    </p>
  )
  const Share = () => (
    <EssayShare
      url={url}
      title={post.title}
      feed={feedPath(post.locale)}
      lang={htmlLang[post.locale]}
      labels={{ copyLink: t.copyLink, copied: t.copied, share: t.share, rss: t.rss }}
    />
  )
  return (
    <>
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: post.summary,
          datePublished: post.date,
          inLanguage: htmlLang[post.locale],
          url,
          author: { '@type': 'Person', name: 'Chien-Yin Wu' },
          timeRequired: `PT${reading.minutes}M`,
        }}
      />
      <article className="academic-document academic-prose">
        <p className="eyebrow">{post.locale === 'zh' ? '研究之外' : 'Beyond research'}</p>
        <h1>{post.title}</h1>
        <MDXLayoutRenderer
          code={post.body.code}
          components={{
            ...components,
            EssayToc,
            EssayMeta,
            EssayReadingTime,
            EssayShare: Share,
          }}
        />
      </article>
    </>
  )
}
