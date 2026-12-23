// The owner's settings (PRD 6.3, D6), kept in $.store across sessions and
// mirrored into session state so the core and the band redraw at once.

import type { RaphaelSettings as Settings } from '../types'

// enabled: the whole mod (ADR-024); off, Claude looks and sounds as without it, and only /raphael answers.
// voice: Raphael speaks; off, captions only and the core stays idle after a reply.
// sensei: Call me Sensei, Japanese voice and the _ja takes; off, English (ADR-004).
// motion: off, a still core and still level bars.
// side: which margin the core sits in (ADR-015).
// lemo: the lemo-opuscar folder holding the venvs and the model; empty, found from the environment.
// pack: persona lines (ADR-018) or the launcher lines saved in voice-packs/launcher-v1.
// cues: work cues spoken while Claude works; off, they show as captions only.
// address: what the Japanese voice calls the owner (sensei 先生, emperor 陛下, none); the English voice says Master unless none.
// tier: Skill Tier (ADR-020), Great Sage (teal) or Raphael (gold); replaced the palette option, a stored palette maps to it.
export type { Settings }

export const DEFAULTS: Settings = {
  enabled: true,
  voice: true,
  sensei: true,
  motion: true,
  tier: 'raphael',
  side: 'right',
  lemo: '',
  pack: 'persona',
  cues: true,
  address: 'sensei',
}
export const STORE_KEY = 'settings'

type Flag = 'enabled' | 'voice' | 'sensei' | 'motion' | 'cues'

/** Reads whatever was stored, keeping only valid fields over the defaults. */
export function coerce(raw: unknown): Settings {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const bool = (k: Flag) => (typeof o[k] === 'boolean' ? (o[k] as boolean) : DEFAULTS[k])
  return {
    enabled: bool('enabled'),
    voice: bool('voice'),
    sensei: bool('sensei'),
    motion: bool('motion'),
    tier: o.tier === 'great-sage' || o.tier === 'raphael' ? o.tier : o.palette === 'teal' ? 'great-sage' : o.palette === 'gold' ? 'raphael' : DEFAULTS.tier,
    side: o.side === 'left' || o.side === 'right' ? o.side : DEFAULTS.side,
    lemo: typeof o.lemo === 'string' ? o.lemo.trim() : DEFAULTS.lemo,
    pack: o.pack === 'launcher' || o.pack === 'persona' ? o.pack : DEFAULTS.pack,
    cues: bool('cues'),
    address: o.address === 'emperor' || o.address === 'sensei' || o.address === 'none' ? o.address : DEFAULTS.address,
  }
}

const ON = new Set(['on', 'yes', 'true', '1'])
const OFF = new Set(['off', 'no', 'false', '0'])

export const USAGE =
  'Usage: /raphael [on|off] [setup] [voice on|off] [sensei on|off] [address sensei|emperor|none] [motion on|off] [tier great-sage|raphael] ' +
  '[side right|left] [pack persona|launcher] [cues on|off] [path <lemo-opuscar folder>|auto]'

/** Applies one `/raphael` argument line; returns the patch, or the reason it is not one. */
export function parseArgs(args: string): { patch: Partial<Settings> } | { error: string } {
  const [name = '', ...rest] = args.trim().split(/\s+/)
  const value = rest.join(' ').trim()
  const v = value.toLowerCase()
  const flag = (k: Flag) =>
    ON.has(v) ? { patch: { [k]: true } } : OFF.has(v) ? { patch: { [k]: false } } : { error: `${k} takes on or off` }
  switch (name.toLowerCase()) {
    case 'on':
    case 'off':
      return value ? { error: USAGE } : { patch: { enabled: name.toLowerCase() === 'on' } }
    case 'voice':
    case 'sensei':
    case 'motion':
    case 'cues':
      return flag(name.toLowerCase() as Flag)
    case 'tier': {
      const t = v.replace(/[\s_]+/g, '-')
      return t === 'great-sage' || t === 'raphael' ? { patch: { tier: t } } : { error: 'tier takes great-sage or raphael' }
    }
    case 'side':
      return v === 'right' || v === 'left' ? { patch: { side: v } } : { error: 'side takes right or left' }
    case 'pack':
      return v === 'persona' || v === 'launcher' ? { patch: { pack: v } } : { error: 'pack takes persona or launcher' }
    case 'address':
      return v === 'sensei' || v === 'emperor' || v === 'none' ? { patch: { address: v } } : { error: 'address takes sensei, emperor or none' }
    case 'path':
      return value ? { patch: { lemo: v === 'auto' ? '' : value } } : { error: 'path takes a folder, or auto' }
    default:
      return { error: USAGE }
  }
}

export const ADDRESS_LABEL: Record<Settings['address'], string> = {
  sensei: 'Sensei (先生), Master in English',
  emperor: 'Emperor (陛下), Master in English',
  none: 'None',
}

/** The tier's palette (ADR-020): Great Sage teal, Raphael gold. */
export const paletteOf = (s: Pick<Settings, 'tier'>) => (s.tier === 'great-sage' ? 'teal' : 'gold')

/** The way back, shown whenever Raphael is off: the band and its cog are gone then. */
export const OFF_HINT = 'Type /raphael on to bring it back.'

export function describe(s: Settings): string {
  const on = (b: boolean) => (b ? 'on' : 'off')
  return [
    s.enabled ? 'Raphael Core: on' : `Raphael Core: off. ${OFF_HINT}`,
    `Voice: ${on(s.voice)}`,
    `Call me Sensei: ${on(s.sensei)}`,
    `Skill Tier: ${s.tier === 'great-sage' ? 'Great Sage (teal)' : 'Raphael (gold)'}`,
    `Address: ${ADDRESS_LABEL[s.address]}`,
    `Motion: ${on(s.motion)}`,
    `Core side: ${s.side}`,
    `Voice pack: ${s.pack === 'persona' ? 'persona' : 'launcher (earlier lines)'}`,
    `Work cues spoken: ${on(s.cues)}`,
    `Voice folder: ${s.lemo || 'auto (LEMO_OPUSCAR_HOME or ~/lemo-opuscar)'}`,
  ].join('\n')
}
