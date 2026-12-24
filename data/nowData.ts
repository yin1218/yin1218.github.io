// "Now" block on the home page. Update `updated` whenever the list changes.
// `lane` reuses the timeline colours (see data/timelineData.ts).
import type { LaneId } from './timelineData'

export interface NowItem {
  lane: LaneId
  label: string
  text: string
  detail: string
  glyph: 'caret' | 'spinner' | 'dots'
  href?: string
}

export const nowUpdated = { iso: '2026-12', label: 'December 2026' }

export const nowItems: NowItem[] = [
  {
    lane: 'research',
    label: 'Studying',
    glyph: 'caret',
    text: 'An ongoing qualitative study of human–AI agent interaction',
    detail: 'Part-time research assistant with Nanyi Bi, NTU · since September 2026',
  },
  {
    lane: 'work',
    label: 'Building',
    glyph: 'spinner',
    text: 'AI agent-led creativity training with Chinese characters',
    detail: 'Full-time research assistant with Nian-Shing Chen, NTNU · since November 2026',
  },
  {
    lane: 'publications',
    label: 'Conditionally accepted',
    glyph: 'dots',
    text: 'AI-generated self-interpretations',
    detail: 'Thesis paper, conditionally accepted to CHI 2027',
    href: '/publications/self-interpretations',
  },
]
