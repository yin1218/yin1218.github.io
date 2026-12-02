import { defineDocumentType, makeSource } from 'contentlayer2/source-files'
import remarkGfm from 'remark-gfm'
import rehypeSlug from 'rehype-slug'

export const Authors = defineDocumentType(() => ({
  name: 'Authors',
  filePathPattern: 'authors/**/*.mdx',
  contentType: 'mdx',
  fields: {
    name: { type: 'string', required: true },
    avatar: { type: 'string' },
    occupation: { type: 'string' },
    company: { type: 'string' },
    email: { type: 'string' },
    twitter: { type: 'string' },
    bluesky: { type: 'string' },
    linkedin: { type: 'string' },
    github: { type: 'string' },
  },
  computedFields: {
    slug: {
      type: 'string',
      resolve: (doc) => doc._raw.flattenedPath.replace(/^.+?(\/)/, ''),
    },
  },
}))

export const Blog = defineDocumentType(() => ({
  name: 'Blog',
  filePathPattern: 'blog/**/*.mdx',
  contentType: 'mdx',
  fields: {
    slug: { type: 'string', required: true },
    locale: { type: 'enum', options: ['en', 'zh'], required: true },
    date: { type: 'date', required: true },
    title: { type: 'string', required: true },
    summary: { type: 'string', required: true },
    draft: { type: 'boolean', default: false },
  },
}))

export default makeSource({
  contentDirPath: 'data',
  documentTypes: [Authors, Blog],
  mdx: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeSlug] },
})
