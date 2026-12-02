import { notFound } from 'next/navigation'
import EssayPage from '@/components/pages/Essay'
import { essay, essays, essayAlternates } from '@/data/essays'
import { genPageMetadata } from 'app/seo'

export function generateStaticParams() {
  return essays('en').map(({ slug }) => ({ slug }))
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = essay(slug, 'en')
  if (!post) notFound()
  const metadata = genPageMetadata({
    title: post.title,
    description: post.summary,
    path: `/blog/${slug}`,
    locale: 'en',
    type: 'article',
  })
  return { ...metadata, alternates: { ...metadata.alternates, languages: essayAlternates(slug) } }
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = essay(slug, 'en')
  if (!post) notFound()
  return <EssayPage post={post} />
}
