// The owner's settings (PRD 6.3, D6), kept in $.store across sessions and
// mirrored into session state so the core and the band redraw at once.

import type { RaphaelSettings as Settings } from '../types'

// voice: Raphael speaks; off, captions only and the core stays idle after a reply.
// sensei: Call me Sensei, Japanese voice and the _ja takes; off, English (ADR-004).
// motion: off, a still core and still level bars.
// side: which margin the core sits in (ADR-015).
// lemo: the lemo-opuscar folder holding the venvs and the model; empty, found from the environment.
export type { Settings }

export const DEFAULTS: Settings = { voice: true, sensei: true, motion: true, palette: 'gold', side: 'right', lemo: '' }
export const STORE_KEY = 'settings'

/** Reads whatever was stored, keeping only valid fields over the defaults. */
export function coerce(raw: unknown): Settings {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const bool = (k: 'voice' | 'sensei' | 'motion') => (typeof o[k] === 'boolean' ? (o[k] as boolean) : DEFAULTS[k])
  return {
    voice: bool('voice'),
    sensei: bool('sensei'),
    motion: bool('motion'),
    palette: o.palette === 'teal' || o.palette === 'gold' ? o.palette : DEFAULTS.palette,
    side: o.side === 'left' || o.side === 'right' ? o.side : DEFAULTS.side,
    lemo: typeof o.lemo === 'string' ? o.lemo.trim() : DEFAULTS.lemo,
  }
}

const ON = new Set(['on', 'yes', 'true', '1'])
const OFF = new Set(['off', 'no', 'false', '0'])

export const USAGE =
  'Usage: /raphael [voice on|off] [sensei on|off] [motion on|off] [palette gold|teal] [side right|left] [path <lemo-opuscar folder>|auto]'

/** Applies one `/raphael` argument line; returns the patch, or the reason it is not one. */
export function parseArgs(args: string): { patch: Partial<Settings> } | { error: string } {
  const [name = '', ...rest] = args.trim().split(/\s+/)
  const value = rest.join(' ').trim()
  const v = value.toLowerCase()
  const flag = (k: 'voice' | 'sensei' | 'motion') =>
    ON.has(v) ? { patch: { [k]: true } } : OFF.has(v) ? { patch: { [k]: false } } : { error: `${k} takes on or off` }
  switch (name.toLowerCase()) {
    case 'voice':
    case 'sensei':
    case 'motion':
      return flag(name.toLowerCase() as 'voice' | 'sensei' | 'motion')
    case 'palette':
      return v === 'gold' || v === 'teal' ? { patch: { palette: v } } : { error: 'palette takes gold or teal' }
    case 'side':
      return v === 'right' || v === 'left' ? { patch: { side: v } } : { error: 'side takes right or left' }
    case 'path':
      return value ? { patch: { lemo: v === 'auto' ? '' : value } } : { error: 'path takes a folder, or auto' }
    default:
      return { error: USAGE }
  }
}

export function describe(s: Settings): string {
  const on = (b: boolean) => (b ? 'on' : 'off')
  return [
    `Voice: ${on(s.voice)}`,
    `Call me Sensei: ${on(s.sensei)}`,
    `Motion: ${on(s.motion)}`,
    `Palette: ${s.palette === 'gold' ? 'Ultimate gold' : 'Wise One teal'}`,
    `Core side: ${s.side}`,
    `Voice folder: ${s.lemo || 'auto (LEMO_OPUSCAR_HOME or ~/lemo-opuscar)'}`,
  ].join('\n')
}
