// One cheap model call per unmatched reply (ADR-005), in the persona's voice
// (RAPHAEL_PERSONA.md, spec specs/voice-persona.md, ADR-018): a tag, a detailed
// English caption and a short spoken line. The mod adds the spoken prefix itself.

import type { EngineInterface } from 'claude-code'

export const TAGS = ['Notice', 'Answer', 'Affirmative', 'Negative', 'Understood', 'Report', 'Warning'] as const
export type Tag = (typeof TAGS)[number]

/** Spoken prefixes per tag: English, and the Japanese kanji the bridge turns into hiragana. */
export const PREFIX: Record<Tag, { en: string; ja: string }> = {
  Notice: { en: 'Notice.', ja: '告。' },
  Answer: { en: 'Answer.', ja: '解。' },
  Affirmative: { en: 'Affirmative.', ja: '是。' },
  Negative: { en: 'Negative.', ja: '否。' },
  Understood: { en: 'Understood.', ja: '了解。' },
  Report: { en: 'Report.', ja: '報告。' },
  Warning: { en: 'Warning.', ja: '警告。' },
}

/** subtitle: the caption (detail); say: the English spoken line; ja: the Japanese one. Both spoken lines carry the prefix. */
export type Line = { tag: Tag; subtitle: string; say: string; ja: string | null }

export const SYSTEM =
  'You are Raphael, an assistant core. Tone: objective, concise, analytical, calm. ' +
  'Never use filler, apologies or exclamation marks. ' +
  "You read a coding assistant's reply and report it. " +
  'Answer with JSON only: {"tag": one of "Notice", "Answer", "Affirmative", "Negative", "Understood", "Report", "Warning"; ' +
  '"caption": English, the technical detail, at most 20 words, digits allowed, no code, no file paths, no markdown; ' +
  '"say": English, the short semantic summary to speak, at most 10 words, small numbers written as words, no prefix word; ' +
  '"ja": the same summary in natural spoken Japanese, at most 30 characters, saying 先生 once near the end, no prefix word}. ' +
  'Tags: Notice for unprompted updates and background completion; Answer for answering a question or presenting results; ' +
  'Affirmative for confirming a condition is true; Negative for a failed check, a missing file or a request that cannot be done; ' +
  'Understood for accepting a task before work begins; Report for a summary of finished multi-step work, commits or cleanups; ' +
  'Warning for usage limits, destructive actions or errors. ' +
  'Examples: tests passed gives {"tag":"Report","caption":"Build succeeded: 20 of 20 tests passed.","say":"Validation complete. All checks passed.","ja":"検証完了。すべて正常です、先生。"}; ' +
  'a commit and push gives {"tag":"Report","caption":"Committed 855524b and pushed to main.","say":"Changes committed and pushed to main.","ja":"変更をコミットし、反映しました、先生。"}; ' +
  'a failed type check gives {"tag":"Negative","caption":"Type check failed: 3 errors in summary.ts.","say":"Type check failed. Isolating the error.","ja":"型チェックに失敗しました、先生。"}; ' +
  'no problems found gives {"tag":"Answer","caption":"No issues found in the reviewed files.","say":"No issues detected. All systems nominal.","ja":"問題ありません、先生。"}.'

/** Keeps a line drawable and speakable: plain ASCII punctuation, no dashes, no markdown, no exclamations. */
export function clean(s: string, max: number): string {
  const t = s
    .replace(/[–—]/g, ', ')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[`*_#>]/g, '')
    .replace(/!+/g, '.')
    .replace(/\b(sorry|apologies|unfortunately)\b,?\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}

/** At most `n` words, ending on a period. */
export function words(s: string, n: number): string {
  const w = s.split(/\s+/).filter(Boolean)
  const t = w.slice(0, n).join(' ').replace(/[,;:]+$/, '')
  return t && !/[.?]$/.test(t) ? t + '.' : t
}

/** Any tag the model or an older pack gives; Tip and unknown ones become Answer. */
export function toTag(t: unknown): Tag {
  return (TAGS as readonly string[]).includes(String(t)) ? (t as Tag) : 'Answer'
}

/** The English spoken line: prefix once, then at most 10 words. */
export function spokenEn(tag: Tag, say: string): string {
  const p = PREFIX[tag].en
  const rest = clean(say, 200).replace(new RegExp(`^${p.replace('.', '\\.')}\\s*`, 'i'), '')
  const body = words(rest, 10)
  return body ? `${p} ${body}` : p
}

/** The Japanese spoken line: kanji prefix once, then at most 30 characters. */
export function spokenJa(tag: Tag, ja: string): string | null {
  const p = PREFIX[tag].ja
  let t = ja.replace(/[–—]/g, '、').replace(/[!！]+/g, '。').trim()
  for (const { ja: k } of Object.values(PREFIX)) if (t.startsWith(k)) t = t.slice(k.length).trim()
  if (!t) return null
  return p + (t.length > 30 ? t.slice(0, 30) : t)
}

/** The reply's first sentence, when the model gives no line. */
export function fallback(reply: string): Line {
  const plain = clean(reply.replace(/```[\s\S]*?```/g, ' '), 400)
  const first = plain.split(/(?<=[.!?])\s/)[0] ?? plain
  const subtitle = clean(first, 80) || 'Done.'
  return { tag: 'Answer', subtitle, say: spokenEn('Answer', subtitle), ja: null }
}

export function parse(text: string): Line | null {
  const m = /\{[\s\S]*\}/.exec(text)
  if (!m) return null
  try {
    const o = JSON.parse(m[0]) as { tag?: string; caption?: string; subtitle?: string; say?: string; ja?: string }
    const caption = typeof o.caption === 'string' ? o.caption : o.subtitle
    if (typeof caption !== 'string' || !caption.trim()) return null
    const tag = toTag(o.tag)
    const subtitle = clean(caption, 140)
    const say = spokenEn(tag, typeof o.say === 'string' && o.say.trim() ? o.say : subtitle)
    const ja = typeof o.ja === 'string' && o.ja.trim() ? spokenJa(tag, o.ja) : null
    return { tag, subtitle, say, ja }
  } catch {
    return null
  }
}

export async function summarize($: EngineInterface, reply: string): Promise<Line> {
  const r = await $.model.complete({
    model: 'haiku',
    system: SYSTEM,
    prompt: `The reply:\n\n${reply.slice(0, 6000)}`,
    maxTokens: 260,
    timeoutMs: 10000,
  })
  return (r.isAnswered && parse(r.text)) || fallback(reply)
}
