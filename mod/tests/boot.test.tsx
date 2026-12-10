import { expect, test } from 'claude-code/testing'

const START = { cwd: '/work/raphael-core', surface: 'desktop', isInteractive: true } as const

// The test runtime has a timer; the mod's types do not declare one.
declare const setTimeout: (run: () => void, ms: number) => unknown
/** Lets the boot line, which session.start starts without waiting, reach the player. */
const settle = () => new Promise<void>(r => setTimeout(r, 400))

test('the boot line plays once per session, so a second start (a reload) does not speak it again', async ($, on) => {
  const boots: string[] = []
  // What session.start reaches below the mod: the look, its command and tool, the voice folder probe.
  on('theme.set', () => ({ value: { isDrawn: true } }) as never)
  on('command.register', () => ({ value: { command: 'raphael' } }) as never)
  on('tool.register', () => ({ value: { tool: 'mcp__raphael-core__spike' } }) as never)
  on('ui.toast', () => ({ value: undefined }) as never)
  on('clock.sleep', () => ({ value: undefined }) as never)
  on('process.hookEnv', () => ({ value: {} }) as never)
  on('process.run', () => ({ value: { code: 0, signal: null, stdout: 'C:\\lemo-opuscar\n', stderr: '' } }) as never)
  // The player: the Windows one takes the clip path on stdin, the others in argv.
  on('process.spawn', async function* (_: unknown, e: { argv: string[]; input?: string }) {
    const line = [...e.argv, e.input ?? ''].join(' ')
    if (/boot/.test(line)) boots.push(line)
    return { value: { code: 0, signal: null } }
  } as never)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start(START)
  await settle()
  await $.session.start(START)
  await settle()
  expect(boots.length).toBe(1)
})
