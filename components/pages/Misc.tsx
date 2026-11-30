import BeyondResearch from '@/components/BeyondResearch'
import { Locale } from '@/data/i18n'

const copy = {
  en: {
    eyebrow: 'Beyond research',
    title: 'Misc.',
    intro:
      'I enjoy visiting cafés, people-watching, taking photographs, and trying a new sport whenever I can.',
  },
  zh: {
    eyebrow: '研究之外',
    title: '其他',
    intro: '我喜歡逛咖啡廳、觀察路人、拍照，有機會就嘗試新的運動。',
  },
}

export default function MiscPage({ locale }: { locale: Locale }) {
  const t = copy[locale]
  return (
    <div className="academic-document academic-prose">
      <p className="eyebrow">{t.eyebrow}</p>
      <h1>{t.title}</h1>
      <p className="document-intro">{t.intro}</p>
      <h2 id="interests" className="sr-only">
        {t.eyebrow}
      </h2>
      <BeyondResearch />
    </div>
  )
}
