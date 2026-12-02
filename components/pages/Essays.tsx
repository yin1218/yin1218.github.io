import Link from '@/components/Link'
import { essays, feedPath } from '@/data/essays'
import { Locale } from '@/data/i18n'

const copy = {
  en: { eyebrow: 'Beyond research', title: 'Essays', subscribe: 'Subscribe via RSS' },
  zh: { eyebrow: '研究之外', title: '隨筆', subscribe: '訂閱 RSS' },
}
export default function EssaysPage({ locale }: { locale: Locale }) {
  const t = copy[locale]
  return (
    <div className="academic-document academic-prose">
      <p className="eyebrow">{t.eyebrow}</p>
      <h1>{t.title}</h1>
      <ul>
        {essays(locale).map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </li>
        ))}
      </ul>
      <p>
        <a href={feedPath(locale)}>{t.subscribe}</a>
      </p>
    </div>
  )
}
