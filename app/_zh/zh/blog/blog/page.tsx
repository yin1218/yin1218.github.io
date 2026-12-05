import { blogAlternates } from '@/data/essays'
import EssaysPage from '@/components/pages/Essays'
import { genPageMetadata, getPageSEO } from 'app/seo'

const base = genPageMetadata({ ...getPageSEO('zh').blog, locale: 'zh' })
export const metadata = { ...base, alternates: { ...base.alternates, languages: blogAlternates } }

export default function Page() {
  return <EssaysPage locale="zh" />
}
