// One cheap model call per unmatched reply (ADR-005): the English subtitle, its
// tag and the Japanese line, in Raphael's voice (launcher THEME.md: short lines in tags).

import type { EngineInterface } from 'claude-code'

export const TAGS = ['Notice', 'Answer', 'Report', 'Warning', 'Tip'] as const
export type Tag = (typeof TAGS)[number]
export type Line = { tag: Tag; subtitle: string; ja: string | null }

export const SYSTEM =
  'You are Raphael, a calm assistant core that announces what just happened, like a starship computer. ' +
  'You read a coding assistant\'s reply and say it back in one short spoken line. ' +
  'Answer with JSON only: {"tag": one of "Notice", "Answer", "Report", "Warning", "Tip"; ' +
  '"subtitle": English, at most 12 words, plain words, no code, no file paths, no markdown; ' +
  '"ja": the same line in natural spoken Japanese, addressing the user as 先生 once, at most 30 characters}. ' +
  'Report for results and summaries, Answer for replies to a question, Warning for failures or risks, ' +
  'Tip for advice, Notice for anything else.'

/** Keeps a line drawable and speakable: plain ASCII punctuation, no dashes, no markdown. */
export function clean(s: string, max: number): string {
  const t = s
    .replace(/[\u2013\u2014]/g, ', ')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[`*_#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}

/** The reply's first sentence, when the model gives no line. */
export function fallback(reply: string): Line {
  const plain = clean(reply.replace(/```[\s\S]*?```/g, ' '), 400)
  const first = plain.split(/(?<=[.!?])\s/)[0] ?? plain
  return { tag: 'Answer', subtitle: clean(first, 80) || 'Done.', ja: null }
}

export function parse(text: string): Line | null {
  const m = /\{[\s\S]*\}/.exec(text)
  if (!m) return null
  try {
    const o = JSON.parse(m[0]) as { tag?: string; subtitle?: string; ja?: string }
    if (typeof o.subtitle !== 'string' || !o.subtitle.trim()) return null
    const tag = (TAGS as readonly string[]).includes(o.tag ?? '') ? (o.tag as Tag) : 'Answer'
    const ja = typeof o.ja === 'string' && o.ja.trim() ? o.ja.replace(/[\u2013\u2014]/g, '、').trim().slice(0, 60) : null
    return { tag, subtitle: clean(o.subtitle, 90), ja }
  } catch {
    return null
  }
}

export async function summarize($: EngineInterface, reply: string): Promise<Line> {
  const r = await $.model.complete({
    model: 'haiku',
    system: SYSTEM,
    prompt: `The reply:\n\n${reply.slice(0, 6000)}`,
    maxTokens: 200,
    timeoutMs: 10000,
  })
  return (r.isAnswered && parse(r.text)) || fallback(reply)
}
