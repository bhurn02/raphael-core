// Recorded lines first (ADR-005): a reply that says exactly a glossary line plays
// its clip, with no model call. Fixed moments (boot, the send line, work cues)
// always use their clips. Two packs (ADR-018): the persona's lines, and the
// earlier launcher lines; the persona pack falls back to a launcher clip it lacks.

import type { RaphaelSettings } from '../types'
import { CLIPS, type Clip } from './clips'
import { PERSONA_CLIPS } from './persona-clips'

export type Pack = RaphaelSettings['pack']
export type Address = RaphaelSettings['address']
export type Tier = RaphaelSettings['tier']
/** `dir` is the pack folder under assets/voice the file lives in. */
export type Pick = { id: string; dir: Pack; clip: Clip }

/** Fixed lines whose Japanese take addresses the owner (one address per turn, spec section 3). */
export const ADDRESSING = new Set(['boot', 'ack', 'task_ack'])
/** Launcher lines the persona pack does not borrow. */
const NOT_BORROWED = new Set(['report'])
const SKIP_MATCH = /^(ack|task_ack|cue_)/

/** Verbs that start an instruction to do coding work. */
const TASK_VERBS =
  /^(fix|build|add|implement|create|make|write|rewrite|refactor|update|change|rename|remove|delete|move|test|debug|commit|push|deploy|migrate|install|set ?up|wire|port|optimi[sz]e|clean ?up|proceed|continue|resume|go ahead|do it|run|render|merge|revert|apply|generate|ship|hide)\b/
/** Openers that leave the instruction after them: "please", "can you", "ok then". */
const OPENER = /^(please|pls|can you|could you|would you|will you|kindly|ok(ay)?|now|then|and|also|so|just|let'?s|lets|i want you to|go and)\b[\s,]*/

/**
 * A prompt that hands over coding work gets the longer send line, "Initiating codebase
 * analysis." (RAPHAEL_PERSONA.md section 4); a question, a request for an explanation or
 * a remark keeps the bare one. A clause must start with a work verb once openers like
 * "please" or "can you" are dropped, so "provide a sample on how to test" is not a task
 * though it says "test". Keyword rules only: no model call, no delay.
 */
export function taskLike(prompt: string): boolean {
  return prompt
    .toLowerCase()
    .split(/[,;.!?\n]+|\b(?:and then|then)\b/)
    .some(clause => {
      let c = clause.trim()
      for (let prev = ''; prev !== c; ) {
        prev = c
        c = c.replace(OPENER, '').trim()
      }
      return TASK_VERBS.test(c)
    })
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()

function tables(pack: Pack): [Pack, Record<string, Clip>][] {
  return pack === 'persona'
    ? [
        ['persona', PERSONA_CLIPS],
        ['launcher', CLIPS],
      ]
    : [['launcher', CLIPS]]
}

/**
 * Clip ids to try for `id`, best first. The tier's own take first (`gs_` for Great Sage,
 * ADR-020), then the shared one. With Sensei on the Japanese takes: 陛下 (`_ja_emperor`)
 * for emperor, the unaddressed `_ja_none` for none (never an addressing `_ja` then), else
 * `_ja`. English takes say Master (`_master`) unless the address is none (ADR-019).
 */
export function clipIds(id: string, sensei: boolean, address: Address = 'sensei', tier: Tier = 'raphael'): string[] {
  const bases = tier === 'great-sage' ? [`gs_${id}`, id] : [id]
  const en = (b: string) => (address === 'none' ? [b] : [`${b}_master`, b])
  const ja = (b: string) =>
    address === 'none'
      ? [`${b}_ja_none`, ...(ADDRESSING.has(id) ? [] : [`${b}_ja`])]
      : [...(address === 'emperor' ? [`${b}_ja_emperor`] : []), `${b}_ja`]
  return sensei ? [...bases.flatMap(ja), ...bases.flatMap(en)] : bases.flatMap(en)
}

/** The clip for `id` in the pack, as `clipIds` orders the takes. */
export function clip(id: string, sensei: boolean, pack: Pack = 'launcher', address: Address = 'sensei', tier: Tier = 'raphael'): Pick | null {
  const ids = clipIds(id, sensei, address, tier)
  for (const [dir, table] of tables(pack)) {
    if (dir === 'launcher' && pack === 'persona' && NOT_BORROWED.has(id)) continue
    for (const k of ids) {
      const c = table[k]
      if (c) return { id: k, dir, clip: c }
    }
  }
  return null
}

/** A glossary line the reply says, as a whole and nothing more. */
export function match(reply: string, sensei: boolean, pack: Pack = 'launcher', address: Address = 'sensei', tier: Tier = 'raphael'): Pick | null {
  const r = norm(reply)
  if (!r) return null
  for (const [dir, table] of tables(pack)) {
    for (const [id, c] of Object.entries(table)) {
      if (/_ja|_master$|^gs_/.test(id) || SKIP_MATCH.test(id)) continue
      if (dir === 'launcher' && pack === 'persona' && NOT_BORROWED.has(id)) continue
      const full = norm(`${c.tag}. ${c.text}`)
      if (r === norm(c.text) || r === full) return clip(id, sensei, pack, address, tier)
    }
  }
  return null
}
