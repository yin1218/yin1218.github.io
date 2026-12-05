'use client'

import { useEffect, useRef } from 'react'
import { useAtmosphere } from './useAtmosphere'

// The café light itself (see "Café atmosphere" in tailwind.css). CSS gives it an idle drift
// on the two inner layers (one per axis); this adds a lagging pull toward the mouse on top
// of that. The pull is a transform on the outer layer only, so it never repaints the gradients.
const PULL_X = 170 // px the light can lean toward the pointer, at the viewport edge
const PULL_Y = 150
const FOLLOW_MS = 200 // easing time constant while the pointer is moving
const SETTLE_MS = 1100 // slower ease back to rest
const REST_AFTER_MS = 1600 // pointer idle this long: let go and settle back into the drift

export default function CafeGlow() {
  const ref = useRef<HTMLDivElement>(null)
  const { atmosphere } = useAtmosphere()

  useEffect(() => {
    const el = ref.current
    if (!el || !atmosphere) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    let x = 0
    let y = 0
    let targetX = 0
    let targetY = 0
    let frame = 0
    let last = 0
    let movedAt = 0
    let listening = false

    const tick = (now: number) => {
      frame = 0
      const dt = Math.min(now - last, 64)
      last = now
      const resting = now - movedAt > REST_AFTER_MS
      if (resting) targetX = targetY = 0
      const k = 1 - Math.exp(-dt / (resting ? SETTLE_MS : FOLLOW_MS))
      x += (targetX - x) * k
      y += (targetY - y) * k
      const settled = resting && Math.abs(x) < 0.05 && Math.abs(y) < 0.05
      if (settled) x = y = 0
      el.style.transform = settled ? '' : `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`
      if (!settled) frame = requestAnimationFrame(tick)
    }
    const run = () => {
      if (frame || document.hidden) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    const pause = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      targetX = (event.clientX / window.innerWidth - 0.5) * 2 * PULL_X
      targetY = (event.clientY / window.innerHeight - 0.5) * 2 * PULL_Y
      movedAt = performance.now()
      run()
    }
    const onVisibility = () => {
      if (document.hidden) pause()
      else if (x || y) run()
    }
    // Follow only a real mouse, and not at all when motion is unwelcome.
    const sync = () => {
      const want = fine.matches && !still.matches
      if (want === listening) return
      listening = want
      if (want) {
        window.addEventListener('pointermove', onMove, { passive: true })
      } else {
        window.removeEventListener('pointermove', onMove)
        pause()
        x = y = targetX = targetY = 0
        el.style.transform = ''
      }
    }

    sync()
    still.addEventListener('change', sync)
    fine.addEventListener('change', sync)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      still.removeEventListener('change', sync)
      fine.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onMove)
      pause()
      el.style.transform = ''
    }
  }, [atmosphere])

  return (
    <div ref={ref} className="cafe-glow" aria-hidden="true">
      <div className="cafe-glow-sway">
        <div className="cafe-glow-light" />
      </div>
    </div>
  )
}
