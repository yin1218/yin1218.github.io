'use client'

import { useEffect, useState } from 'react'
import { track } from '@/components/track'
import Link from '@/components/Link'
import { Locale, htmlLang, localeFromPathname, publicLocales } from '@/data/i18n'
import { dictionary } from '@/data/dictionary'

// GitHub Pages serves the one exported 404.html for every unknown URL, including those under
// /zh, so the text switches to the language of the address once the page is in the browser.
export default function NotFoundPage({ locale: initial }: { locale: Locale }) {
  const [locale, setLocale] = useState(initial)
  useEffect(() => {
    // A hidden language's addresses get the default-language page.
    const fromPath = localeFromPathname(window.location.pathname)
    if (publicLocales.includes(fromPath)) setLocale(fromPath)
  }, [])
  // The address that failed and, for links within the site, the page it was linked from.
  useEffect(() => {
    const { pathname, origin } = window.location
    const from = document.referrer.startsWith(`${origin}/`)
      ? new URL(document.referrer).pathname
      : document.referrer
        ? 'external'
        : 'direct'
    track('page_not_found', { resource: pathname.slice(0, 200), from })
  }, [])
  const t = dictionary[locale].notFound
  return (
    <div
      lang={locale === initial ? undefined : htmlLang[locale]}
      className="flex flex-col items-start justify-start md:mt-24 md:flex-row md:items-center md:justify-center md:space-x-6"
    >
      <div className="space-x-2 pt-6 pb-8 md:space-y-5">
        <h1 className="text-6xl leading-9 font-extrabold tracking-tight text-gray-900 md:border-r-2 md:px-6 md:text-8xl md:leading-14 dark:text-gray-100">
          404
        </h1>
      </div>
      <div className="max-w-md">
        <p className="mb-4 text-xl leading-normal font-bold md:text-2xl">{t.heading}</p>
        <p className="mb-8">{t.body}</p>
        <Link
          href="/"
          className="focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400 inline rounded-lg border border-transparent bg-blue-600 px-4 py-2 text-sm leading-5 font-medium text-white shadow-xs transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 dark:hover:bg-blue-500"
        >
          {t.back}
        </Link>
      </div>
    </div>
  )
}
