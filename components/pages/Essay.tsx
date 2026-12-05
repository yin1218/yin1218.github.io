import { MDXLayoutRenderer } from 'pliny/mdx-components'
import { components } from '@/components/MDXComponents'
import type { Blog } from 'contentlayer/generated'
import StructuredData from '@/components/StructuredData'
import { absoluteUrl } from 'app/seo'
import { htmlLang, localizePath } from '@/data/i18n'
import { dictionary } from '@/data/dictionary'
import { essaySections } from '@/data/essays'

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
        }}
      />
      <article className="academic-document academic-prose">
        <p className="eyebrow">{post.locale === 'zh' ? '研究之外' : 'Beyond research'}</p>
        <h1>{post.title}</h1>
        <MDXLayoutRenderer code={post.body.code} components={{ ...components, EssayToc }} />
      </article>
    </>
  )
}
