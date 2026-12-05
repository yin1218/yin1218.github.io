'use client'

import { useEffect, useRef, useState } from 'react'

type Props = {
  url: string
  title: string
  feed: string
  lang: string
  labels: { copyLink: string; copied: string; share: string; rss: string }
}

// For browsers without the async clipboard API, and pages not served over HTTPS.
function copyWithSelection(text: string) {
  const field = document.createElement('textarea')
  field.value = text
  field.setAttribute('readonly', '')
  field.style.position = 'fixed'
  field.style.opacity = '0'
  document.body.appendChild(field)
  field.select()
  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    field.remove()
  }
}

async function copy(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Permission refused: try the older way.
  }
  return copyWithSelection(text)
}

export default function EssayShare({ url, title, feed, lang, labels }: Props) {
  const [copied, setCopied] = useState(false)
  // The system share sheet exists on phones and some desktops; known only in the browser.
  const [canShare, setCanShare] = useState(false)
  const reset = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    setCanShare(typeof navigator.share === 'function')
    return () => clearTimeout(reset.current)
  }, [])

  const onCopy = async () => {
    if (!(await copy(url))) return
    setCopied(true)
    clearTimeout(reset.current)
    reset.current = setTimeout(() => setCopied(false), 2000)
  }
  const onShare = () => {
    // Rejects when the visitor closes the sheet.
    navigator.share({ title, url }).catch(() => {})
  }

  return (
    <div className="essay-share" lang={lang}>
      <button
        type="button"
        onClick={onCopy}
        data-analytics-event="essay_share"
        data-analytics-resource="copy-link"
      >
        {copied ? labels.copied : labels.copyLink}
      </button>
      {canShare && (
        <button
          type="button"
          onClick={onShare}
          data-analytics-event="essay_share"
          data-analytics-resource="share-sheet"
        >
          {labels.share}
        </button>
      )}
      <a href={feed} data-analytics-event="feed_open" data-analytics-resource="rss">
        {labels.rss}
      </a>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? labels.copied : ''}
      </span>
    </div>
  )
}
