import { expect, mock, test } from 'claude-code/testing'

import { PALETTES } from '../hooks/look'
import { sceneSvg } from '../hooks/scene'
import { DEFAULTS, USAGE, coerce, describe, parseArgs } from '../hooks/settings'

const START = { cwd: '/work/raphael-core', surface: 'desktop', isInteractive: true } as const
const CMD = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const

test('stored settings keep only valid fields over the defaults', async () => {
  expect(coerce(undefined)).toEqual(DEFAULTS)
  const s = coerce({ voice: false, palette: 'purple', side: 'left', lemo: '  /opt/lemo ', extra: 1 })
  expect(s.voice).toBe(false)
  expect(s.tier).toBe('raphael')
  expect(s.side).toBe('left')
  expect(s.lemo).toBe('/opt/lemo')
  expect(s.sensei).toBe(true)
})

test('/raphael arguments', async () => {
  expect(parseArgs('sensei off')).toEqual({ patch: { sensei: false } })
  expect(parseArgs('VOICE on')).toEqual({ patch: { voice: true } })
  expect(parseArgs('tier great-sage')).toEqual({ patch: { tier: 'great-sage' } })
  expect(parseArgs('tier Great Sage')).toEqual({ patch: { tier: 'great-sage' } })
  expect(parseArgs('address none')).toEqual({ patch: { address: 'none' } })
  expect(parseArgs('pack launcher')).toEqual({ patch: { pack: 'launcher' } })
  expect(parseArgs('address emperor')).toEqual({ patch: { address: 'emperor' } })
  expect(parseArgs('cues off')).toEqual({ patch: { cues: false } })
  expect('error' in parseArgs('address king')).toBe(true)
  expect(coerce({ pack: 'other', address: 'emperor', cues: false })).toEqual({ ...DEFAULTS, address: 'emperor', cues: false })
  expect(parseArgs('side left')).toEqual({ patch: { side: 'left' } })
  expect(parseArgs('path auto')).toEqual({ patch: { lemo: '' } })
  expect(parseArgs('path D:/tools/lemo-opuscar')).toEqual({ patch: { lemo: 'D:/tools/lemo-opuscar' } })
  expect('error' in parseArgs('motion maybe')).toBe(true)
  expect(parseArgs('dance')).toEqual({ error: USAGE })
  expect(describe(DEFAULTS).includes('Call me Sensei: on')).toBe(true)
})

test('on and off switch the whole mod, on by default (ADR-024)', async () => {
  expect(parseArgs('off')).toEqual({ patch: { enabled: false } })
  expect(parseArgs('ON')).toEqual({ patch: { enabled: true } })
  expect(parseArgs('off voice')).toEqual({ error: USAGE })
  expect(coerce({ voice: false }).enabled).toBe(true)
  expect(describe({ ...DEFAULTS, enabled: false }).includes('Type /raphael on')).toBe(true)
})

test('a stored palette becomes its Skill Tier (ADR-020); a stored tier wins', async () => {
  expect(coerce({ palette: 'teal' }).tier).toBe('great-sage')
  expect(coerce({ palette: 'gold' }).tier).toBe('raphael')
  expect(coerce({ palette: 'teal', tier: 'raphael' }).tier).toBe('raphael')
  expect('palette' in coerce({ palette: 'teal' })).toBe(false)
})

test('motion off draws a still core with no animation', async () => {
  const still = sceneSvg(PALETTES.gold, { mode: 'reading', motion: false, layout: 'right' })
  expect(still.includes('@keyframes')).toBe(false)
  expect(still.includes('animation:')).toBe(false)
  expect(still.includes('.core{transform:scale(.97)}')).toBe(true)
  expect(sceneSvg(PALETTES.gold, { mode: 'reading', layout: 'right' }).includes('@keyframes')).toBe(true)
})

test('/raphael changes a setting at once and stores it', async ($, on) => {
  mock.store(on, { settings: { ...DEFAULTS, sensei: false } })
  on('command.register', () => ({ value: { command: 'raphael' } }))
  on('tool.register', () => ({ value: { tool: 'mcp__raphael-core__spike' } }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 't' } }) as never)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start(START)
  const shown = await $.command.run({ command: 'raphael', args: 'motion off', ...CMD })
  expect(shown.text?.includes('Motion: off')).toBe(true)
  expect(shown.text?.includes('Call me Sensei: off')).toBe(true)
  const after = await $.command.run({ command: 'raphael', args: 'tier great-sage', ...CMD })
  expect(after.text?.includes('Motion: off')).toBe(true)
  expect(after.text?.includes('Great Sage (teal)')).toBe(true)
  const bad = await $.command.run({ command: 'raphael', args: 'tier ciel', ...CMD })
  expect(bad.text?.startsWith('tier takes great-sage or raphael')).toBe(true)
})
