import Link from './Link'
import ThemeSwitch from './ThemeSwitch'
import SidebarNavigation, { type PageSections } from './SidebarNavigation'
import LanguageSwitch from './LanguageSwitch'
import siteMetadata from '@/data/siteMetadata'
import { Locale } from '@/data/i18n'
import { dictionary } from '@/data/dictionary'
import { showSidebarTagline } from '@/data/siteFeatures'

export default function Sidebar({
  locale,
  pairedSlugs,
  postSections,
}: {
  locale: Locale
  pairedSlugs: string[]
  postSections: PageSections
}) {
  const t = dictionary[locale]
  return (
    <aside className="site-sidebar" aria-label={t.sidebarLabel}>
      <div className="sidebar-identity">
        <div className="sidebar-brand-row">
          <Link className="academic-wordmark" href="/">
            {locale === 'zh' ? siteMetadata.nativeName : siteMetadata.author}
          </Link>
          <div className="sidebar-tools">
            <LanguageSwitch pairedSlugs={pairedSlugs} />
            <ThemeSwitch />
          </div>
        </div>
        {showSidebarTagline && <p>{t.tagline}</p>}
      </div>
      <SidebarNavigation postSections={postSections} />
    </aside>
  )
}
