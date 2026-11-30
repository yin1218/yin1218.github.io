import MiscPage from '@/components/pages/Misc'
import { genPageMetadata, getPageSEO } from 'app/seo'

export const metadata = genPageMetadata({ ...getPageSEO('en').misc, locale: 'en' })

export default function Page() {
  return <MiscPage locale="en" />
}
