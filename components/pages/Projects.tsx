import ProjectList from '@/components/ProjectList'
import StructuredData from '@/components/StructuredData'
import { projectsStructuredData } from '@/data/structuredData'
import { Locale } from '@/data/i18n'

const copy = {
  en: {
    title: 'Projects',
  },
  zh: {
    title: '專案',
  },
}

export default function ProjectsPage({ locale }: { locale: Locale }) {
  const t = copy[locale]
  return (
    <div className="academic-document">
      <StructuredData data={projectsStructuredData(locale)} />
      <h1>{t.title}</h1>
      <div className="mt-10">
        <ProjectList detailed />
      </div>
    </div>
  )
}
