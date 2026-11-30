type EventData = Record<string, string | number>

type AnalyticsWindow = Window & {
  umami?: {
    track: (name: string, data: EventData) => Promise<unknown> | void
  }
}

// Events raised before the tracker script has loaded wait here for a few seconds.
const RETRY_MS = 500
const MAX_RETRIES = 20
const MAX_QUEUED = 50
const queue: { name: string; data: EventData }[] = []
let retries = 0
let timer: ReturnType<typeof setTimeout> | undefined

function send(name: string, data: EventData) {
  const tracker = (window as AnalyticsWindow).umami
  if (!tracker) return false
  try {
    const request = tracker.track(name, data)
    if (request) void request.catch(() => {})
  } catch {
    // Ignore: analytics is optional.
  }
  return true
}

function drain() {
  timer = undefined
  if ((window as AnalyticsWindow).umami) {
    queue.splice(0).forEach((event) => send(event.name, event.data))
  } else if (++retries < MAX_RETRIES) {
    timer = setTimeout(drain, RETRY_MS)
  } else {
    // Blocked or not configured: give up.
    queue.length = 0
  }
}

// Sends one event to Umami. Does nothing in development, when no Website ID is configured,
// or when the tracker is blocked; a failure never interrupts the interaction.
export function track(name: string, data: EventData = {}) {
  if (process.env.NODE_ENV !== 'production' || typeof window === 'undefined') return
  // The page is recorded now, so a queued event keeps the page it happened on.
  const event = { page: window.location.pathname, ...data }
  if (send(name, event)) return
  if (retries >= MAX_RETRIES || queue.length >= MAX_QUEUED) return
  queue.push({ name, data: event })
  if (!timer) timer = setTimeout(drain, RETRY_MS)
}
