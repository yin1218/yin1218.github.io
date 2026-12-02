import { MDXLayoutRenderer } from 'pliny/mdx-components'
import { components } from '@/components/MDXComponents'
import type { Blog } from 'contentlayer/generated'
import StructuredData from '@/components/StructuredData'
import { absoluteUrl } from 'app/seo'
import { htmlLang, localizePath } from '@/data/i18n'

export default function EssayPage({ post }: { post: Blog }) {
  const url = absoluteUrl(localizePath(`/blog/${post.slug}`, post.locale))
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
        <MDXLayoutRenderer code={post.body.code} components={components} />
      </article>
    </>
  )
}
