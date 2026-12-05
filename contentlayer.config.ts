import { defineDocumentType, makeSource } from 'contentlayer2/source-files'
import remarkGfm from 'remark-gfm'
import rehypeSlug from 'rehype-slug'
import GithubSlugger from 'github-slugger'
import { remark } from 'remark'
import { visit } from 'unist-util-visit'

type MdNode = {
  type: string
  name?: string
  value?: string
  depth?: number
  attributes?: { name?: string; value?: unknown }[]
  children?: MdNode[]
}
const nodeText = (node: MdNode): string =>
  node.type === 'html' ? '' : (node.value ?? (node.children ?? []).map(nodeText).join(''))

// The h2 headings of a post, for "On this page". Markdown headings get the id rehype-slug gives
// them (one slugger over every heading, in order); `<h2 id="…">` written as JSX keeps its own id.
function sectionHeadings(raw: string): { id: string; title: string }[] {
  const slugger = new GithubSlugger()
  const sections: { id: string; title: string }[] = []
  visit(remark().parse(raw) as MdNode, (node: MdNode) => {
    if (node.type === 'heading') {
      const title = nodeText(node)
      const id = slugger.slug(title)
      if (node.depth === 2) sections.push({ id, title })
    } else if (node.type === 'html') {
      const match = /^<h2\s[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/.exec(node.value ?? '')
      const title = match?.[2].replace(/<[^>]+>/g, '').trim()
      if (match && title) sections.push({ id: match[1], title })
    }
  })
  return sections
}

// Places <EssayToc /> (the small-screen section list) after a post's `essay-meta` line, or first.
function remarkEssayToc() {
  return (tree: MdNode) => {
    const children = tree.children ?? []
    const meta = children.findIndex(
      (node) =>
        node.type === 'mdxJsxFlowElement' &&
        node.attributes?.some((attr) => attr.name === 'className' && attr.value === 'essay-meta')
    )
    const first = children.findIndex((node) => node.type !== 'mdxjsEsm' && node.type !== 'yaml')
    children.splice(meta === -1 ? Math.max(first, 0) : meta + 1, 0, {
      type: 'mdxJsxFlowElement',
      name: 'EssayToc',
      attributes: [],
      children: [],
    })
  }
}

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
  computedFields: {
    toc: { type: 'json', resolve: (doc) => sectionHeadings(doc.body.raw) },
  },
}))

export default makeSource({
  contentDirPath: 'data',
  documentTypes: [Authors, Blog],
  mdx: { remarkPlugins: [remarkGfm, remarkEssayToc], rehypePlugins: [rehypeSlug] },
})
