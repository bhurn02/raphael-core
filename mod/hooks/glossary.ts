// Recorded launcher lines first (ADR-005): a reply that says exactly a glossary
// line plays its clip, with no model call. Fixed moments (boot, the affirmative)
// always use their clips.

import { CLIPS, type Clip } from './clips'

export type Pick = { id: string; clip: Clip }

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()

/** The clip for `id`, its Japanese take when Sensei is on and one exists (launcher Audio.play). */
export function clip(id: string, sensei: boolean): Pick | null {
  const ja = sensei ? CLIPS[`${id}_ja`] : undefined
  if (ja) return { id: `${id}_ja`, clip: ja }
  const en = CLIPS[id]
  return en ? { id, clip: en } : null
}

/** A glossary line the reply says, as a whole and nothing more. */
export function match(reply: string, sensei: boolean): Pick | null {
  const r = norm(reply)
  if (!r) return null
  for (const [id, c] of Object.entries(CLIPS)) {
    if (id.endsWith('_ja') || id === 'ack') continue
    const full = norm(`${c.tag}. ${c.text}`)
    if (r === norm(c.text) || r === full) return clip(id, sensei)
  }
  return null
}
