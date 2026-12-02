import SportsList from '@/components/SportsList'
import { getSports } from '@/data/localized'
import { Locale } from '@/data/i18n'

export default function SportsSection({
  locale,
  kind,
}: {
  locale: Locale
  kind: 'tried' | 'next'
}) {
  const { triedSports, nextSports } = getSports(locale)
  const sports = kind === 'tried' ? triedSports : nextSports
  const label =
    locale === 'zh'
      ? kind === 'tried'
        ? '目前試過'
        : '接下來想試'
      : kind === 'tried'
        ? 'Tried so far'
        : 'Next on the list'
  return (
    <>
      <h2 id={kind}>
        {label}
        {locale === 'zh' ? '（' : ' ('}
        {sports.length}
        {locale === 'zh' ? '）' : ')'}
      </h2>
      <SportsList sports={sports} limit={kind === 'tried' ? 12 : undefined} />
    </>
  )
}
