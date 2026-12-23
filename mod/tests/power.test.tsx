import { expect, mock, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

import { DEFAULTS } from '../hooks/settings'

const START = { cwd: '/work/raphael-core', surface: 'desktop', isInteractive: true } as const
const CMD = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const

// The test runtime has a timer; the mod's types do not declare one.
declare const setTimeout: (run: () => void, ms: number) => unknown
const settle = () => new Promise<void>(r => setTimeout(r, 400))

/** What the mod reaches below it, recorded: theme sets and clears, and lines sent to the player. */
function world(on: Parameters<TestBody>[1], enabled: boolean) {
  const seen = { set: 0, clear: 0, played: 0 }
  mock.store(on, { settings: { ...DEFAULTS, enabled } })
  on('theme.set', () => (seen.set++, { value: { isDrawn: true } }) as never)
  on('theme.clear', () => (seen.clear++, { value: { isDrawn: true } }) as never)
  on('command.register', () => ({ value: { command: 'raphael' } }) as never)
  on('tool.register', () => ({ value: { tool: 'mcp__raphael-core__spike' } }) as never)
  on('ui.toast', () => ({ value: undefined }) as never)
  on('clock.sleep', () => ({ value: undefined }) as never)
  on('process.hookEnv', () => ({ value: {} }) as never)
  on('process.run', () => ({ value: { code: 0, signal: null, stdout: 'C:\\lemo-opuscar\n', stderr: '' } }) as never)
  on('process.spawn', async function* (_: unknown, e: { argv: string[]; input?: string }) {
    if (/\.wav/.test([...e.argv, e.input ?? ''].join(' '))) seen.played++
    return { value: { code: 0, signal: null } }
  } as never)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  return seen
}

test('off at session start: no theme, no boot line, and no other mod\'s theme cleared; on brings both', async ($, on) => {
  const seen = world(on, false)
  await $.session.start(START)
  await settle()
  expect(seen).toEqual({ set: 0, clear: 0, played: 0 })
  // A tier change while off is saved but draws nothing.
  await $.command.run({ command: 'raphael', args: 'tier great-sage', ...CMD })
  expect(seen.set).toBe(0)
  const r = await $.command.run({ command: 'raphael', args: 'on', ...CMD })
  await settle()
  expect(r.text?.startsWith('Raphael Core: on')).toBe(true)
  expect(seen).toEqual({ set: 1, clear: 0, played: 1 })
})

test('/raphael off clears the theme, says how to come back, and keeps the other settings', async ($, on) => {
  const seen = world(on, true)
  await $.session.start(START)
  await settle()
  expect(seen.set).toBe(1)
  const played = seen.played
  await $.command.run({ command: 'raphael', args: 'motion off', ...CMD })
  const off = await $.command.run({ command: 'raphael', args: 'off', ...CMD })
  expect(off.text?.startsWith('Raphael Core: off. Type /raphael on')).toBe(true)
  expect(off.text?.includes('Motion: off')).toBe(true)
  expect(seen.clear).toBe(1)
  // Back on: the look returns, the boot line does not play a second time.
  await $.command.run({ command: 'raphael', args: 'on', ...CMD })
  await settle()
  expect(seen.set).toBe(2)
  expect(seen.played).toBe(played)
})
