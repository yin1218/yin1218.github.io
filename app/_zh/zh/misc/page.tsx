import MiscPage from '@/components/pages/Misc'
import { genPageMetadata, getPageSEO } from 'app/seo'

export const metadata = genPageMetadata({ ...getPageSEO('zh').misc, locale: 'zh' })

export default function Page() {
  return <MiscPage locale="zh" />
}
