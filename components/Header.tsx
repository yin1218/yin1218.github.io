import siteMetadata from '@/data/siteMetadata'
import Link from './Link'
import MobileNav from './MobileNav'
import type { PageSections } from './SidebarNavigation'
import ThemeSwitch from './ThemeSwitch'
import LanguageSwitch from './LanguageSwitch'
import { Locale } from '@/data/i18n'
import { dictionary } from '@/data/dictionary'

export default function Header({
  locale,
  pairedSlugs,
  postSections,
}: {
  locale: Locale
  pairedSlugs: string[]
  postSections: PageSections
}) {
  return (
    <header className="academic-header mobile-site-header">
      <Link href="/" aria-label={dictionary[locale].homeLabel} className="academic-wordmark">
        {locale === 'zh' ? siteMetadata.nativeName : siteMetadata.author}
      </Link>
      <div className="flex items-center gap-5">
        <LanguageSwitch pairedSlugs={pairedSlugs} />
        <ThemeSwitch />
        <MobileNav postSections={postSections} />
      </div>
    </header>
  )
}
