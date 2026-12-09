import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import type { Caption, CoreMode, Speech } from '../types'
import { BOOT_ENV } from './envelope'
import { HUD_H, HUD_W, hudSvg } from './hud'
import { PALETTES, themeColors, type PaletteName } from './look'
import { sceneSvg } from './scene'
import { toBase64, toneWav } from './wav'

export const SCENE = 'rafael-core'
const BOOT_WAV = 'assets/voice/boot.wav'

const mode = atom({ plugin: 'rafael-core', key: 'mode' } as const, 'standby' as CoreMode, { shape: 'mode-1' })
const sub = atom({ plugin: 'rafael-core', key: 'sub' } as const, null as Caption | null, { shape: 'sub-1' })
const speech = atom({ plugin: 'rafael-core', key: 'speech' } as const, null as Speech | null, { shape: 'speech-1' })
const project = atom({ plugin: 'rafael-core', key: 'project' } as const, 'claude', { shape: 'project-1' })

// Phase 4 makes these settings; Phase 2 ships the launcher defaults.
const palette: PaletteName = 'gold'

/** Seconds since this load, so the rings keep their phase across redraws. */
const t0 = performance.now()
const clock = () => (performance.now() - t0) / 1000

let after: Timer | undefined
let fit: 'slice' | 'meet' = 'slice'
let clear = false

/** Windows player through a child process (ADR-011): a WAV path on stdin. */
export const WIN_PLAYER = [
  'powershell.exe', '-NoProfile', '-NonInteractive', '-Command',
  '$p=[Console]::In.ReadLine();(New-Object Media.SoundPlayer $p).PlaySync()',
]
const WIN_PLAYER_B64 = [
  'powershell.exe', '-NoProfile', '-NonInteractive', '-Command',
  '$b=[Convert]::FromBase64String([Console]::In.ReadToEnd());$m=New-Object IO.MemoryStream(,$b);(New-Object Media.SoundPlayer $m).PlaySync()',
]

export async function setLook($: EngineInterface): Promise<string> {
  const { theme, problems } = themeColors(palette)
  const unpainted = problems.find(l => l.startsWith("Desktop won't paint"))
  if (unpainted) $.ui.toast(unpainted)
  const glass = clear ? { blur: 2, tint: '#0B0502', opacity: 0.3 } : undefined
  const set = await $.theme.set({ colors: theme, backdrop: { scene: SCENE, ...(glass ? { glass } : {}) } })
  return set.isDrawn ? 'look set' : `look not drawn: ${'reason' in set ? String(set.reason) : ''}`
}

/** Moves the core to a state; a caption stays 0.9 s after speech, as the launcher. */
export async function setState($: EngineInterface, next: CoreMode, caption?: Caption | null, s?: Speech | null) {
  after?.cancel()
  after = undefined
  await update($, speech, () => s ?? null)
  await update($, mode, () => next)
  if (caption !== undefined) await update($, sub, () => caption)
}

async function speak($: EngineInterface, caption: Caption, env: number[], wav: string, delayMs = 350): Promise<string> {
  await setState($, 'speaking', caption, { env, delayMs })
  const t = performance.now()
  void $.process
    .run(WIN_PLAYER, { stdin: `${$.plugin.root}/${wav}`.replace(/\//g, '\\') + '\n', timeoutMs: 30000 })
    .catch(() => {})
  const ms = Math.round(delayMs + (env.length / 30) * 1000 + 300)
  after = $.clock.after(ms, () => {
    void setState($, 'standby').then(() => {
      after = $.clock.after(900, () => void update($, sub, () => null))
    })
  })
  return `speaking ${caption.tag}: ${caption.text} (${Math.round(performance.now() - t)} ms to start)`
}

export const HELP = [
  'Usage: /rafael-spike <look | standby | reading | speaking | listening | wav>',
  'look: set the theme and Voice Core backdrop',
  'standby, reading, speaking, listening: show that core state (speaking plays the boot line)',
  'wav: play a generated tone through the Windows player',
].join('\n')

async function act($: EngineInterface, action: string): Promise<string> {
  switch (action) {
    case 'look':
      return setLook($)
    case 'standby':
      await setState($, 'standby', null)
      return 'standby'
    case 'reading':
      await setState($, 'reading', { tag: 'Answer', text: 'Affirmative.' })
      return 'reading'
    case 'listening':
      await setState($, 'listening', { tag: 'Listening', text: 'Speak now…' })
      return 'listening'
    case 'speaking':
      return speak($, { tag: 'Notice', text: 'System online. Welcome back.' }, BOOT_ENV, BOOT_WAV)
    case 'clear':
    case 'frosted':
      clear = action === 'clear'
      return setLook($)
    case 'meet':
    case 'slice':
      fit = action
      await update($, mode, m => m)
      await setLook($)
      return `fit ${fit}`
    case 'wav': {
      const r = await $.process.run(WIN_PLAYER_B64, { stdin: toBase64(toneWav()), timeoutMs: 8000 })
      return `process player: exit ${r.exitCode}`
    }
    default:
      return HELP
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const name = e.cwd.split(/[\\/]/).filter(Boolean).at(-1) ?? 'claude'
    await update($, project, () => name)
    await setLook($)
    await $.command.register({
      name: 'rafael-spike',
      description: 'Rafael Core look checks: theme, core states, player',
      argumentHint: 'look | standby | reading | speaking | listening | wav',
    })
    await $.tool.register({
      name: 'spike',
      description: 'Rafael Core look checks. action: look | standby | reading | speaking | listening | wav.',
      inputSchema: {
        type: 'object',
        properties: { action: { type: 'string', enum: ['look', 'standby', 'reading', 'speaking', 'listening', 'wav', 'meet', 'slice', 'clear', 'frosted'] } },
        required: ['action'],
      },
      isDeferred: false,
    })
    return next(e)
  })

  on('command.run', { command: 'rafael-spike' }, async ($, e) => ({ text: await act($, e.args.trim()) }))

  on('tool.run', { tool: 'mcp__rafael-core__spike' as never }, async ($, e: unknown) => ({
    result: await act($, (e as { action?: string }).action ?? ''),
  }))

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    if (e.props.scene !== SCENE) return next(e)
    const { Svg } = $.ui.resolve(e)
    const m = await read($, mode)
    const s = await read($, speech)
    const source = sceneSvg(PALETTES[palette], { mode: m, env: s?.env, delayMs: s?.delayMs, clock: clock(), fit })
    return <Svg source={source} alt={`Rafael voice core, ${m}`} />
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || (e.surface !== 'desktop' && e.surface !== 'mobile')) return next(e)
    const { Svg } = $.ui.resolve(e)
    const source = hudSvg(PALETTES[palette], {
      mode: await read($, mode),
      project: await read($, project),
      sub: await read($, sub),
    })
    return <Svg source={source} alt="Rafael status" width={HUD_W} height={HUD_H} />
  })
}
