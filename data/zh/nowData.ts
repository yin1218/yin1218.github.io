// Traditional Chinese (Taiwan) counterpart of data/nowData.ts (same order, same lanes).
import type { NowItem } from '../nowData'

export const nowUpdated = { iso: '2026-12', label: '2026 年 12 月' }

export const nowItems: NowItem[] = [
  {
    lane: 'research',
    label: '研究中',
    glyph: 'caret',
    text: '一項進行中的質性研究：人與 AI 代理人的互動',
    detail: '於臺大擔任 Nanyi Bi 的兼任研究助理 · 2026 年 9 月起',
  },
  {
    lane: 'work',
    label: '開發中',
    glyph: 'spinner',
    text: '以 AI 代理人引導漢字創造力訓練的系統與實驗',
    detail: '於臺師大擔任 Nian-Shing Chen 的專任研究助理 · 2026 年 11 月起',
  },
  {
    lane: 'publications',
    label: '有條件接受',
    glyph: 'dots',
    text: 'AI 生成的自我詮釋',
    detail: '碩士論文，已獲 CHI 2027 有條件接受',
    href: '/publications/self-interpretations',
  },
]
