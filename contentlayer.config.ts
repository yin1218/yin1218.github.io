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

// Reading time, counted over the prose only: Chinese is read by the character, other text by
// the word, and a word counter alone would put a Chinese post at a minute or two.
const CJK_PER_MINUTE = 450
const WORDS_PER_MINUTE = 220
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu
function readingTime(raw: string) {
  const prose = raw
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ') // MDX comments
    .replace(/^(?:import|export)\s.*$/gm, ' ')
    .replace(/^\[\^[^\]]+\]:.*(?:\n(?: {2,}|\t).*)*/gm, ' ') // footnote definitions
    .replace(/\[\^[^\]]+\]/g, ' ') // footnote references
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1') // links keep their text
    .replace(/https?:\/\/[^\s)>\]]+/g, ' ')
    .replace(/<[^>]+>/g, ' ') // JSX and HTML tags
  const cjk = prose.match(CJK)?.length ?? 0
  const words =
    prose.replace(CJK, ' ').match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu)?.length ?? 0
  return {
    minutes: Math.max(1, Math.ceil(cjk / CJK_PER_MINUTE + words / WORDS_PER_MINUTE)),
    cjk,
    words,
    // The language the post is written in, which is not always its locale.
    lang: cjk > words ? 'zh' : 'en',
  }
}

const jsx = (name: string, flow = true): MdNode => ({
  type: flow ? 'mdxJsxFlowElement' : 'mdxJsxTextElement',
  name,
  attributes: [],
  children: [],
})
const hasClass = (node: MdNode, className: string) =>
  node.type === 'mdxJsxFlowElement' &&
  !!node.attributes?.some((attr) => attr.name === 'className' && attr.value === className)

// Adds what every post gets but no MDX file writes by hand. Each is a component that only essay
// pages fill in (see MDXComponents):
// - <EssayReadingTime /> after the date in the `essay-meta` line, or <EssayMeta /> (a line of
//   its own) when the post has none;
// - <EssayToc /> (the small-screen section list) after that line;
// - <EssayShare /> at the end, before a closing "back" link. Footnotes still render after it.
function remarkEssayParts() {
  return (tree: MdNode) => {
    const children = tree.children ?? []
    let meta = children.findIndex((node) => hasClass(node, 'essay-meta'))
    if (meta === -1) {
      const intro = children.findIndex((node) => hasClass(node, 'document-intro'))
      const first = children.findIndex((node) => node.type !== 'mdxjsEsm' && node.type !== 'yaml')
      meta = intro === -1 ? Math.max(first, 0) : intro + 1
      children.splice(meta, 0, jsx('EssayMeta'))
    } else {
      const line = (children[meta].children ??= [])
      const date = line.findIndex((node) => node.name === 'time')
      const time = jsx('EssayReadingTime', false)
      if (date === -1) line.unshift(time, { type: 'text', value: ' · ' })
      else line.splice(date + 1, 0, { type: 'text', value: ' · ' }, time)
    }
    children.splice(meta + 1, 0, jsx('EssayToc'))

    let end = children.length
    while (end > 0 && children[end - 1].type === 'footnoteDefinition') end--
    const last = children[end - 1]
    if (last?.name === 'Link' && hasClass(last, 'project-link')) end--
    children.splice(end, 0, jsx('EssayShare'))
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
    readingTime: { type: 'json', resolve: (doc) => readingTime(doc.body.raw) },
  },
}))

export default makeSource({
  contentDirPath: 'data',
  documentTypes: [Authors, Blog],
  mdx: { remarkPlugins: [remarkGfm, remarkEssayParts], rehypePlugins: [rehypeSlug] },
})
