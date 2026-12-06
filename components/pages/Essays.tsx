import Link from '@/components/Link'
import { essays, feedPath, readingTime } from '@/data/essays'
import { Locale, htmlLang } from '@/data/i18n'
import { dictionary } from '@/data/dictionary'

const copy = {
  en: { eyebrow: 'Beyond research', title: 'Blog', subscribe: 'Subscribe via RSS' },
  zh: { eyebrow: '研究之外', title: '部落格', subscribe: '訂閱 RSS' },
}
export default function EssaysPage({ locale }: { locale: Locale }) {
  const t = copy[locale]
  return (
    <div className="academic-document academic-prose">
      <p className="eyebrow">{t.eyebrow}</p>
      <h1>{t.title}</h1>
      <ul className="essay-list">
        {essays(locale).map((post) => {
          const { minutes } = readingTime(post)
          const month = new Date(post.date).toLocaleDateString(
            locale === 'zh' ? 'zh-TW' : 'en-US',
            {
              year: 'numeric',
              month: 'short',
              timeZone: 'UTC',
            }
          )
          return (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              <span className="essay-list-meta" lang={htmlLang[locale]}>
                <time dateTime={post.date.slice(0, 7)}>{month}</time> ·{' '}
                {dictionary[locale].essay.readingTime(minutes)}
              </span>
            </li>
          )
        })}
      </ul>
      <p className="essay-list-feed">
        <a href={feedPath(locale)}>{t.subscribe}</a>
      </p>
    </div>
  )
}
