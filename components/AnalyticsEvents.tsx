'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { track } from './track'

// Sections shorter than this are treated as scrolled past, not read.
const MIN_SECONDS = 3
// An entry counts as viewed once it has stayed on screen this long.
const VIEW_MS = 1000
const DEPTH_STEPS = [25, 50, 75, 100]
// Individual entries whose visibility is recorded: projects, publications, CV entries, and cards.
const ENTRIES =
  '.project-entry, .publication-item, .academic-entry, .beyond-card, .home-now-item, .study-process'

// The section being read is the last landmark that starts above the middle of the viewport.
// Landmarks are sections with an id, and headings with an id on pages written as prose.
function currentSection() {
  const middle = window.innerHeight / 2
  let current: string | null = null
  document.querySelectorAll<HTMLElement>('section[id], h2[id]').forEach((element) => {
    if (element.tagName === 'H2' && element.closest('section[id]')) return
    if (element.getBoundingClientRect().top <= middle) current = element.id
  })
  return current
}

// Where on the page something happened: the section, or the part of the site's frame.
function placement(element: Element) {
  if (element.closest('.mobile-navigation-dialog')) return 'mobile-nav'
  if (element.closest('.site-sidebar')) return 'sidebar'
  if (element.closest('.academic-header')) return 'header'
  if (element.closest('.academic-footer')) return 'footer'
  const block = element.closest<HTMLElement>(
    '.project-entry[id], .publication-item[id], .beyond-card[aria-labelledby], section[id]'
  )
  return block?.id || block?.getAttribute('aria-labelledby') || 'main'
}

// A stable name for an entry: its id, or the id or text of its own heading.
function entryName(element: HTMLElement) {
  return (
    element.id ||
    element.getAttribute('aria-labelledby') ||
    element.querySelector('h2, h3, .home-now-label')?.textContent?.trim().slice(0, 80) ||
    element.className
  )
}

// CV entries share titles, so their organization is added.
function entryDetail(element: HTMLElement) {
  return element.querySelector('.entry-organization')?.textContent?.trim().slice(0, 80) ?? ''
}

export default function AnalyticsEvents() {
  const pathname = usePathname()

  // Clicks on anything marked with data-analytics-event. A middle click opens a link in a new
  // tab and raises auxclick instead of click.
  useEffect(() => {
    const recordClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return
      const element = event.target.closest<HTMLElement>('[data-analytics-event]')
      const eventName = element?.dataset.analyticsEvent
      if (!element || !eventName) return
      const isLink = element.tagName === 'A'
      if (event.button !== 0 && !(event.button === 1 && isLink)) return
      const newTab =
        event.button === 1 ||
        event.metaKey ||
        event.ctrlKey ||
        element.getAttribute('target') === '_blank'
      track(eventName, {
        resource: element.dataset.analyticsResource || eventName,
        placement: placement(element),
        ...(isLink ? { opens: newTab ? 'new-tab' : 'same-tab' } : {}),
      })
    }
    document.addEventListener('click', recordClick, true)
    document.addEventListener('auxclick', recordClick, true)
    return () => {
      document.removeEventListener('click', recordClick, true)
      document.removeEventListener('auxclick', recordClick, true)
    }
  }, [])

  // Copying and printing. The copied text itself is never sent, only where it was and its length.
  useEffect(() => {
    const onCopy = () => {
      const selection = document.getSelection()
      const text = selection?.toString() ?? ''
      const node = selection?.anchorNode
      const element = node instanceof Element ? node : node?.parentElement
      if (!text.trim() || !element) return
      track(text.includes('@') ? 'email_copy' : 'text_copy', {
        placement: placement(element),
        length: text.length,
      })
    }
    const onPrint = () => track('page_print')
    document.addEventListener('copy', onCopy)
    window.addEventListener('beforeprint', onPrint)
    return () => {
      document.removeEventListener('copy', onCopy)
      window.removeEventListener('beforeprint', onPrint)
    }
  }, [])

  // Each project, publication, and other entry the visitor actually saw, once per page view.
  // Project filters replace the entries, so newly added ones are picked up as well.
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return
    const main = document.getElementById('main-content')
    if (!main) return
    const page = pathname
    const seen = new Set<string>()
    const watched = new Set<Element>()
    const timers = new Map<Element, number>()

    const cancel = (element: Element) => {
      window.clearTimeout(timers.get(element))
      timers.delete(element)
    }
    const record = (element: HTMLElement) => {
      timers.delete(element)
      if (document.visibilityState !== 'visible') return
      const resource = entryName(element)
      const detail = entryDetail(element)
      const key = `${resource}|${detail}`
      if (seen.has(key)) return
      seen.add(key)
      observer.unobserve(element)
      track('entry_view', { resource, ...(detail ? { detail } : {}), page })
    }
    // Half the entry on screen, or, for an entry taller than the screen, half the screen filled.
    const observer = new IntersectionObserver(
      (changes) => {
        changes.forEach(({ target, intersectionRatio, intersectionRect }) => {
          const visible =
            intersectionRatio >= 0.5 || intersectionRect.height >= window.innerHeight / 2
          if (!visible) cancel(target)
          else if (!timers.has(target)) {
            timers.set(
              target,
              window.setTimeout(() => record(target as HTMLElement), VIEW_MS)
            )
          }
        })
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.75, 1] }
    )
    const scan = () => {
      watched.forEach((element) => {
        if (element.isConnected) return
        cancel(element)
        observer.unobserve(element)
        watched.delete(element)
      })
      main.querySelectorAll(ENTRIES).forEach((element) => {
        if (watched.has(element)) return
        watched.add(element)
        observer.observe(element)
      })
    }
    scan()
    const mutations = new MutationObserver(scan)
    mutations.observe(main, { childList: true, subtree: true })
    return () => {
      mutations.disconnect()
      observer.disconnect()
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [pathname])

  // Time spent in each section of the page, counted once a second while the tab is visible
  // and reported when the visitor leaves the page or hides the tab. Scroll depth and the first
  // view of each section are reported as they happen.
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return
    const page = pathname
    const seconds = new Map<string, number>()
    const viewed = new Set<string>()
    const reached = new Set<number>()
    let deepest = 0
    let elapsed = 0

    const tick = () => {
      if (document.visibilityState !== 'visible') return
      elapsed += 1
      const section = currentSection()
      if (section) {
        seconds.set(section, (seconds.get(section) ?? 0) + 1)
        if (!viewed.has(section)) {
          viewed.add(section)
          track('section_view', { section, order: viewed.size, after: elapsed, page })
        }
      }
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      const depth = scrollable > 0 ? Math.round((window.scrollY / scrollable) * 100) : 100
      deepest = Math.max(deepest, Math.min(depth, 100))
      // A page that fits on one screen has nothing to scroll.
      if (scrollable <= 0) return
      DEPTH_STEPS.forEach((step) => {
        if (deepest < step || reached.has(step)) return
        reached.add(step)
        track('scroll_depth', { resource: `${step}%`, depth: step, after: elapsed, page })
      })
    }
    const flush = () => {
      let total = 0
      seconds.forEach((value, section) => {
        total += value
        if (value >= MIN_SECONDS) track('section_dwell', { section, seconds: value, page })
      })
      if (total >= MIN_SECONDS) track('page_read', { seconds: total, depth: deepest, page })
      seconds.clear()
    }
    const onHide = () => {
      if (document.visibilityState === 'hidden') flush()
    }

    const timer = window.setInterval(tick, 1000)
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', flush)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [pathname])

  return null
}
