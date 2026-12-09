import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import type { Caption, CoreMode, Speech } from '../types'
import { ensureBridge, renderLine, type BridgeState } from './bridge'
import { clip, match, type Pick } from './glossary'
import { HUD_H, HUD_W, hudSvg } from './hud'
import { PALETTES, themeColors, type PaletteName } from './look'
import { resolvePaths, type Paths } from './paths'
import { play, type Playing } from './player'
import { sceneSvg } from './scene'
import { summarize, type Line } from './summary'

export const SCENE = 'rafael-core'

const mode = atom({ plugin: 'rafael-core', key: 'mode' } as const, 'standby' as CoreMode, { shape: 'mode-1' })
const sub = atom({ plugin: 'rafael-core', key: 'sub' } as const, null as Caption | null, { shape: 'sub-1' })
const speech = atom({ plugin: 'rafael-core', key: 'speech' } as const, null as Speech | null, { shape: 'speech-1' })
const project = atom({ plugin: 'rafael-core', key: 'project' } as const, 'claude', { shape: 'project-1' })
const attention = atom({ plugin: 'rafael-core', key: 'attention' } as const, false, { shape: 'attention-1' })

// Phase 4 makes these settings; until then the launcher defaults (ADR-004).
const palette: PaletteName = 'gold'
const sensei = true
// The core sits in the right margin, clear of the chat column (ADR-015).
const layout = 'right' as const
/** The player starts about this long after it is asked (powershell start-up). */
const PLAYER_LAG_MS = 350

/** Seconds since this load, so the rings keep their phase across redraws. */
const t0 = performance.now()
const clock = () => (performance.now() - t0) / 1000

let paths: Paths | undefined
let bridge: BridgeState | undefined
let after: Timer | undefined
let playing: Playing | undefined
/** Bumped by every prompt, so a reply line still rendering for an older turn is dropped. */
let turn = 0
let warned = false

export async function setLook($: EngineInterface): Promise<string> {
  const { theme, problems } = themeColors(palette)
  const unpainted = problems.find(l => l.startsWith("Desktop won't paint"))
  if (unpainted) $.ui.toast(unpainted)
  const set = await $.theme.set({ colors: theme, backdrop: { scene: SCENE } })
  return set.isDrawn ? 'look set' : `look not drawn: ${'reason' in set ? String(set.reason) : ''}`
}

/** Moves the core to a state; `caption` undefined keeps the current one. */
export async function setState($: EngineInterface, next: CoreMode, caption?: Caption | null, s?: Speech | null) {
  after?.cancel()
  after = undefined
  await update($, speech, () => s ?? null)
  await update($, mode, () => next)
  if (caption !== undefined) await update($, sub, () => caption)
}

function cutSpeech() {
  playing?.stop()
  playing = undefined
}

/** Back to STANDBY when a line ends; the caption fades 0.9 s later, as the launcher. */
function settle($: EngineInterface, ms: number, back: CoreMode = 'standby') {
  after = $.clock.after(ms, () => {
    void setState($, back).then(() => {
      if (back === 'standby') after = $.clock.after(900, () => void update($, sub, () => null))
    })
  })
}

/** Speaks a WAV with its envelope: SPEAKING, caption, player, then STANDBY. */
async function say($: EngineInterface, wav: string, env: number[], caption: Caption, back: CoreMode = 'standby') {
  cutSpeech()
  const p = paths ?? (paths = await resolvePaths($))
  await setState($, 'speaking', caption, { env, delayMs: PLAYER_LAG_MS })
  playing = play($, wav, p.windows)
  settle($, PLAYER_LAG_MS + (env.length / 30) * 1000 + 250, back)
}

async function sayClip($: EngineInterface, pick: Pick, back: CoreMode = 'standby') {
  const root = $.plugin.root.replace(/[\\/]+$/, '')
  const sep = /^[A-Za-z]:[\\/]/.test(root) ? '\\' : '/'
  await say($, `${root}${sep}assets${sep}voice${sep}${pick.id}.wav`, pick.clip.env, { tag: pick.clip.tag, text: pick.clip.text }, back)
}

/** One warning per session when the voice cannot be made (PRD 6.4). */
async function warn($: EngineInterface, why: string) {
  await update($, attention, () => true)
  if (warned) return
  warned = true
  $.ui.toast(`Rafael: ${why}. Replies show as subtitles only.`)
}

/** The reply flow (PRD 6.2): glossary clip, or summary line rendered by Kokoro. */
async function speakReply($: EngineInterface, reply: string, mine: number) {
  const hit = match(reply, sensei)
  if (hit) {
    if (mine === turn) await sayClip($, hit)
    return
  }
  let line: Line
  try {
    line = await summarize($, reply)
  } catch {
    line = { tag: 'Answer', subtitle: 'Done.', ja: null }
  }
  if (mine !== turn) return
  const caption = { tag: line.tag, text: line.subtitle }
  const ja = sensei && line.ja
  try {
    bridge ??= { p: paths ?? (paths = await resolvePaths($)) }
    const r = await renderLine($, bridge, ja ? line.ja! : line.subtitle, ja ? 'jf_alpha' : 'af_heart')
    if (mine !== turn) return
    await update($, attention, () => false)
    await say($, r.wav, r.env, caption)
  } catch (err) {
    if (mine !== turn) return
    await setState($, 'standby', caption)
    settle($, 4000)
    await warn($, err instanceof Error ? err.message : String(err))
  }
}

export const HELP = [
  'Usage: /rafael-spike <look | standby | reading | speaking | listening | boot | reply TEXT>',
  'look: set the theme and Voice Core backdrop',
  'standby, reading, listening: show that core state; speaking and boot: play the boot line',
  'reply TEXT: run the reply flow on TEXT (summary, Kokoro, player)',
].join('\n')

async function act($: EngineInterface, line: string): Promise<string> {
  const [action = '', ...rest] = line.trim().split(/\s+/)
  switch (action) {
    case 'look':
      return setLook($)
    case 'standby':
      cutSpeech()
      await setState($, 'standby', null)
      return 'standby'
    case 'reading':
      await setState($, 'reading', { tag: 'Answer', text: 'Affirmative.' })
      return 'reading'
    case 'listening':
      await setState($, 'listening', { tag: 'Listening', text: 'Speak now…' })
      return 'listening'
    case 'speaking':
    case 'boot': {
      const pick = clip('boot', sensei)
      if (pick) await sayClip($, pick)
      return 'boot line'
    }
    case 'reply': {
      const mine = ++turn
      await setState($, 'reading', { tag: 'Answer', text: 'Affirmative.' })
      const t = performance.now()
      await speakReply($, rest.join(' '), mine)
      const s = await read($, sub)
      return `reply spoken after ${Math.round(performance.now() - t)} ms: ${s?.tag}: ${s?.text}`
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
      description: 'Rafael Core checks: theme, core states, voice',
      argumentHint: 'look | standby | reading | listening | boot | reply TEXT',
    })
    await $.tool.register({
      name: 'spike',
      description: 'Rafael Core checks. action: look | standby | reading | speaking | listening | boot | "reply <text>".',
      inputSchema: { type: 'object', properties: { action: { type: 'string' } }, required: ['action'] },
      isDeferred: false,
    })
    const r = await next(e)
    // Boot line, and the bridge warmed for the first reply, without holding the session start.
    void (async () => {
      const pick = clip('boot', sensei)
      if (pick && e.surface !== 'terminal') await sayClip($, pick)
      try {
        paths ??= await resolvePaths($)
        bridge ??= { p: paths }
        if (!(await ensureBridge($, bridge))) await warn($, 'voice bridge not found')
      } catch (err) {
        await warn($, err instanceof Error ? err.message : String(err))
      }
    })()
    return r
  })

  // A sent prompt: speech cut off, the launcher's affirmative, READING while Claude responds (ADR-013).
  on('prompt.submit', async ($, e, next) => {
    const main = (e as { agentId?: string }).agentId === undefined
    if (main && !e.text.trimStart().startsWith('/')) {
      turn++
      const pick = clip('ack', sensei)
      if (pick) await sayClip($, pick, 'reading')
      await setState($, 'reading', { tag: 'Answer', text: 'Affirmative.' })
    }
    return next(e)
  })

  // The reply is done: speak it (PRD 6.2), without holding the turn.
  on('turn.complete', async ($, e, next) => {
    const r = await next(e)
    const ended = e as { agentId?: string; answer?: string; isAborted?: boolean }
    if (ended.agentId !== undefined) return r
    const mine = turn
    if (ended.isAborted || !ended.answer?.trim()) {
      if ((await read($, mode)) === 'reading') {
        await setState($, 'standby')
        after = $.clock.after(900, () => void update($, sub, () => null))
      }
      return r
    }
    void speakReply($, ended.answer, mine)
    return r
  })

  on('command.run', { command: 'rafael-spike' }, async ($, e) => ({ text: await act($, e.args) }))

  on('tool.run', { tool: 'mcp__rafael-core__spike' as never }, async ($, e: unknown) => ({
    result: await act($, (e as { action?: string }).action ?? ''),
  }))

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    if (e.props.scene !== SCENE) return next(e)
    const { Svg } = $.ui.resolve(e)
    const m = await read($, mode)
    const s = await read($, speech)
    const source = sceneSvg(PALETTES[palette], { mode: m, env: s?.env, delayMs: s?.delayMs, clock: clock(), layout })
    return <Svg source={source} alt={`Rafael voice core, ${m}`} />
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || (e.surface !== 'desktop' && e.surface !== 'mobile')) return next(e)
    const { Svg } = $.ui.resolve(e)
    const source = hudSvg(PALETTES[palette], {
      mode: await read($, mode),
      project: await read($, project),
      sub: await read($, sub),
      attention: await read($, attention),
    })
    return <Svg source={source} alt="Rafael status" width={HUD_W} height={HUD_H} />
  })
}
