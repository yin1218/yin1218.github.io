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
      <ul>
        {essays(locale).map((post) => {
          const { minutes, lang } = readingTime(post)
          return (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>{' '}
              <span className="essay-list-meta" lang={htmlLang[lang]}>
                {dictionary[lang].essay.readingTime(minutes)}
              </span>
            </li>
          )
        })}
      </ul>
      <p>
        <a href={feedPath(locale)}>{t.subscribe}</a>
      </p>
    </div>
  )
}
