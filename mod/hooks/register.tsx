import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import type { Fps } from '../types'
import { coreSvg, SCENE } from './backdrop'
import { BOOT_ENV, resample } from './envelope'
import { toBase64, toneWav } from './wav'

const BOOT = 'assets/voice/boot.ogg'

const level = atom({ plugin: 'rafael-core', key: 'level' } as const, 0, { shape: 'level-1' })
const fps = atom({ plugin: 'rafael-core', key: 'fps' } as const, 0 as Fps, { shape: 'fps-1' })
const origins = atom({ plugin: 'rafael-core', key: 'origins' } as const, {} as Record<string, number>, {
  shape: 'origins-1',
})
const log = atom({ plugin: 'rafael-core', key: 'log' } as const, [] as string[], { shape: 'log-1' })

export const HELP = [
  'Usage: /rafael-spike <audio | wav | pulse 15 | pulse 30 | pulse off | origins | origins reset>',
  'audio: play boot.ogg as an asset',
  'wav: play a generated 440 Hz tone as base64 WAV',
  'pulse: pulse the backdrop core from the boot envelope at 15 or 30 fps, with the clip',
  'origins: show prompt.change origin counts (type, clear, then dictate)',
].join('\n')

// Module variables start over on reload; the engine stops its timers then.
let pulseTimer: Timer | undefined

// Pulse metrics: when each timer tick and each backdrop draw happened.
const stats = { ticks: [] as number[], draws: [] as number[], since: 0 }

export function spread(times: readonly number[]): string {
  if (times.length < 2) return `${times.length} events`
  const gaps = times.slice(1).map((t, i) => t - (times[i] ?? t)).sort((a, b) => a - b)
  const secs = ((times.at(-1) ?? 0) - (times[0] ?? 0)) / 1000
  const pick = (q: number) => (gaps[Math.min(gaps.length - 1, Math.floor(q * gaps.length))] ?? 0).toFixed(1)
  return `${times.length} in ${secs.toFixed(1)} s (${(times.length / Math.max(secs, 0.001)).toFixed(1)}/s), gap ms p50 ${pick(0.5)} p95 ${pick(0.95)} max ${pick(1)}`
}

function statsText(): string {
  return `ticks: ${spread(stats.ticks)}
draws: ${spread(stats.draws)}`
}

async function play($: EngineInterface, clip: Parameters<EngineInterface['audio']['play']>[0], name: string) {
  try {
    await $.audio.play(clip)
    $.ui.toast(`${name}: played`)
    return `${name}: play resolved. Did you hear it?`
  } catch (err) {
    const why = err instanceof Error ? err.message : String(err)
    $.ui.toast(`${name}: ${why}`)
    return `${name}: play rejected: ${why}`
  }
}

// Per-OS player spike (Windows): WAV bytes on stdin, played by PowerShell.
export const WIN_PLAYER = [
  'powershell.exe', '-NoProfile', '-NonInteractive', '-Command',
  '$b=[Convert]::FromBase64String([Console]::In.ReadToEnd());' +
    '$m=New-Object IO.MemoryStream(,$b);(New-Object Media.SoundPlayer $m).PlaySync()',
]

async function playProcess($: EngineInterface): Promise<string> {
  const t = performance.now()
  const r = await $.process.run(WIN_PLAYER, { stdin: toBase64(toneWav()), timeoutMs: 8000 })
  const ms = Math.round(performance.now() - t)
  return `process player: exit ${r.exitCode} after ${ms} ms${r.stderr ? `, stderr: ${r.stderr.slice(0, 300)}` : ''}`
}

async function pulse($: EngineInterface, rate: Fps): Promise<string> {
  pulseTimer?.cancel()
  pulseTimer = undefined
  if (rate === 0) {
    await update($, fps, () => 0 as Fps)
    await update($, level, () => 0)
    return 'Pulse stopped.'
  }
  const set = await $.theme.set({ backdrop: { scene: SCENE } })
  const frames = resample(BOOT_ENV, rate)
  const gap = Math.round(rate * 0.5)
  let i = 0
  await update($, fps, () => rate)
  stats.ticks = []
  stats.draws = []
  stats.since = performance.now()
  pulseTimer = $.clock.every(Math.round(1000 / rate), () => {
    stats.ticks.push(performance.now())
    const at = i % (frames.length + gap)
    if (at === 0) void $.audio.play({ asset: BOOT }).catch(() => {})
    void update($, level, () => frames[at] ?? 0)
    i++
  })
  const drawn = set.isDrawn ? 'backdrop drawn' : `backdrop not drawn: ${'reason' in set ? String(set.reason) : 'no reason given'}`
  return `Pulse at ${rate} fps, boot clip looping with its envelope (${drawn}). Stop with /rafael-spike pulse off.`
}

async function showOrigins($: EngineInterface): Promise<string> {
  const counts = await read($, origins)
  const lines = await read($, log)
  const summary = Object.entries(counts)
    .map(([k, n]) => `${k}: ${n}`)
    .join(', ')
  return `Origins: ${summary || 'none yet'}\nLast events (kind:length):\n${lines.join(' ') || 'none'}`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'rafael-spike',
      description: 'Rafael Core Phase 1 spike: audio, backdrop pulse, prompt origins',
      argumentHint: 'audio | wav | pulse 15|30|off | origins [reset]',
    })
    // The same spike, callable by the model, so the checks can run unattended.
    await $.tool.register({
      name: 'spike',
      description:
        'Rafael Core Phase 1 spike. action: audio | wav | wav_process | pulse15 | pulse30 | off | origins | origins_reset | stats. ' +
        'pulse15 and pulse30 take seconds (default 8, at most 8): the pulse runs that long, then stops and answers tick and draw timing.',
      inputSchema: {
        type: 'object',
        properties: {
          action: { type: 'string', enum: ['audio', 'wav', 'wav_process', 'pulse15', 'pulse30', 'off', 'origins', 'origins_reset', 'stats'] },
          seconds: { type: 'number' },
        },
        required: ['action'],
      },
      isDeferred: false,
    })
    return next(e)
  })

  on('command.run', { command: 'rafael-spike' }, async ($, e) => {
    const [cmd, arg] = e.args.trim().split(/\s+/)
    switch (cmd) {
      case 'audio':
        return { text: await play($, { asset: BOOT }, 'asset boot.ogg') }
      case 'wav':
        return { text: await play($, { base64: toBase64(toneWav()), mime: 'audio/wav' }, 'base64 wav') }
      case 'pulse':
        if (arg === '15' || arg === '30') return { text: await pulse($, Number(arg) as Fps) }
        if (arg === 'off') return { text: await pulse($, 0) }
        return { text: HELP }
      case 'origins':
        if (arg === 'reset') {
          await update($, origins, () => ({}))
          await update($, log, () => [])
          return { text: 'Origins cleared.' }
        }
        return { text: await showOrigins($) }
      case 'stats':
        return { text: statsText() }
      default:
        return { text: HELP }
    }
  })


  on('tool.run', { tool: 'mcp__rafael-core__spike' as never }, async ($, e: unknown) => {
    const input = e as { action?: string; seconds?: number }
    switch (input.action) {
      case 'audio':
        return { result: await play($, { asset: BOOT }, 'asset boot.ogg') }
      case 'wav':
        return { result: await play($, { base64: toBase64(toneWav()), mime: 'audio/wav' }, 'base64 wav') }
      case 'wav_process':
        return { result: await playProcess($) }
      case 'pulse15':
      case 'pulse30': {
        const started = await pulse($, input.action === 'pulse15' ? 15 : 30)
        await $.clock.sleep(Math.min(8, input.seconds ?? 8) * 1000)
        const measured = statsText()
        await pulse($, 0)
        return { result: `${started}
${measured}
Stopped.` }
      }
      case 'off':
        return { result: await pulse($, 0) }
      case 'origins':
        return { result: await showOrigins($) }
      case 'origins_reset':
        await update($, origins, () => ({}))
        await update($, log, () => [])
        return { result: 'Origins cleared.' }
      case 'stats':
        return { result: statsText() }
      default:
        return { result: HELP }
    }
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    if (e.props.scene !== SCENE) return next(e)
    const { Svg } = $.ui.resolve(e)
    const l = await read($, level)
    if (pulseTimer) stats.draws.push(performance.now())
    return <Svg source={coreSvg(l)} alt="Rafael core, pulsing with the voice" />
  })

  on('prompt.change', async ($, e, next) => {
    const kind = e.origin.kind
    await update($, origins, o => ({ ...o, [kind]: (o[kind] ?? 0) + 1 }))
    await update($, log, l => [...l, `${kind}:${e.text.length}`].slice(-40))
    $.ui.status(`prompt origin: ${kind}`)
    return next(e)
  })
}
