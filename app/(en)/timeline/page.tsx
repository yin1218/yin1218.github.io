import MovedPage from '@/components/pages/Moved'
import { showTimeline } from '@/data/siteFeatures'
import { absoluteUrl } from 'app/seo'

// A retired address kept alive; it forwards to its new home.
export const metadata = {
  title: 'Timeline',
  robots: { index: false, follow: true },
  alternates: { canonical: absoluteUrl('/resume') },
}

export default function Page() {
  return showTimeline ? (
    <MovedPage locale="en" to="/resume#timeline" label="Go to the CV timeline" />
  ) : (
    <MovedPage locale="en" to="/resume" label="Go to the CV" />
  )
}
