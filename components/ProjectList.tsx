'use client'

import Image from '@/components/Image'
import Link from '@/components/Link'
import { getProjects } from '@/data/localized'
import { dictionary } from '@/data/dictionary'
import { useLocale } from './useLocale'

export default function ProjectList({
  featuredOnly = false,
  detailed = false,
}: {
  featuredOnly?: boolean
  detailed?: boolean
}) {
  const locale = useLocale()
  const t = dictionary[locale].projects
  const projectsData = getProjects(locale)
  const demoNote = (project: (typeof projectsData)[number]) =>
    project.demoLanguage === 'zh' ? ` ${t.demoInChinese}` : ''
  const projects = featuredOnly ? projectsData.filter((project) => project.featured) : projectsData
  return (
    <div className="project-list">
      {projects.map((project, index) => (
        <article
          id={project.id}
          aria-labelledby={`${project.id}-title`}
          className={project.imgSrc ? 'project-entry' : 'project-entry project-entry-text'}
          key={project.id}
        >
          {project.imgSrc && project.href && (
            <Link
              href={project.href}
              analyticsResource={project.id}
              aria-label={`${t.view(project.title)}${demoNote(project)}`}
            >
              <Image
                src={project.imgSrc}
                alt={project.title}
                width={544}
                height={306}
                sizes="(max-width: 639px) 352px, 180px"
                className="project-image"
                priority={index === 0}
                fetchPriority={index === 0 ? 'high' : undefined}
              />
            </Link>
          )}
          {project.imgSrc && !project.href && (
            <Image
              src={project.imgSrc}
              alt={project.title}
              width={544}
              height={306}
              sizes="(max-width: 639px) 352px, 180px"
              className="project-image"
              priority={index === 0}
              fetchPriority={index === 0 ? 'high' : undefined}
            />
          )}
          <div>
            <span className="research-number">{project.date}</span>
            <h2 id={`${project.id}-title`}>
              {project.href ? (
                <Link href={project.href} analyticsResource={project.id}>
                  {project.title}
                </Link>
              ) : (
                project.title
              )}
            </h2>
            <p>{project.description}</p>
            {detailed && project.contribution && (
              <p className="project-contribution">{project.contribution}</p>
            )}
            {project.href && (
              <Link
                className="project-link"
                href={project.href}
                analyticsResource={project.id}
                aria-label={`${t.watchDemo}${demoNote(project)}: ${project.title}`}
              >
                {t.watchDemo}
                {demoNote(project)} <span aria-hidden="true">↗</span>
              </Link>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}
