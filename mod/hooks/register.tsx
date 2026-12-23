import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import type { Caption, CoreMode, RaphaelSettings as Settings, Speech } from '../types'
import { ensureBridge, leaveBridge, queueDir, renderLine, type BridgeState } from './bridge'
import { CUE_TEXT, NO_CUE, cueEnding, cueFor, nextCue, type CueState } from './cues'
import { clip, match, taskLike, type Pick } from './glossary'
import { cogSvg, hudSvg } from './hud'
import { PALETTES, themeColors } from './look'
import { resolvePaths, type Paths } from './paths'
import { play, type Playing } from './player'
import { sceneSvg } from './scene'
import { ADDRESS_LABEL, DEFAULTS, OFF_HINT, STORE_KEY, USAGE, coerce, describe, paletteOf, parseArgs } from './settings'
import { runSetup } from './setup'
import { ADDRESS_WORD, addressJa, fallback, subtitleOf, summarize, type Line } from './summary'

export const SCENE = 'raphael-core'

const mode = atom({ plugin: 'raphael-core', key: 'mode' } as const, 'standby' as CoreMode, { shape: 'mode-1' })
const sub = atom({ plugin: 'raphael-core', key: 'sub' } as const, null as Caption | null, { shape: 'sub-2' })
const speech = atom({ plugin: 'raphael-core', key: 'speech' } as const, null as Speech | null, { shape: 'speech-1' })
const project = atom({ plugin: 'raphael-core', key: 'project' } as const, 'claude', { shape: 'project-1' })
const attention = atom({ plugin: 'raphael-core', key: 'attention' } as const, false, { shape: 'attention-1' })
const settings = atom({ plugin: 'raphael-core', key: 'settings' } as const, DEFAULTS as Settings, { shape: 'settings-3' })
const configOpen = atom({ plugin: 'raphael-core', key: 'configOpen' } as const, false, { shape: 'config-open-1' })
const booted = atom({ plugin: 'raphael-core', key: 'booted' } as const, false, { shape: 'booted-1' })

/**
 * True for the first caller in a session, false after. A reload runs `session.start` again with
 * fresh module variables, so a clip from the earlier load cannot be cut: the boot line plays once.
 */
export async function claimBoot($: EngineInterface): Promise<boolean> {
  let first = false
  await update($, booted, was => {
    first = !was
    return true
  })
  return first
}

/** From the player's `go` to sound out of the speakers (device buffer). */
const OUTPUT_LAG_MS = 60
/** The longest wait for a player's `go` before the pulse starts anyway. */
const START_WAIT_MS = 3000

/** Seconds since this load, so the rings keep their phase across redraws. */
const t0 = performance.now()
const clock = () => (performance.now() - t0) / 1000

let paths: Paths | undefined
let bridge: BridgeState | undefined
let after: Timer | undefined
let playing: Playing | undefined
/** Bumped by every prompt, so a reply line still rendering for an older turn is dropped. */
let turn = 0
/** The turn in which the owner was last addressed (先生 or 陛下): at most once per turn (spec section 3). */
let addressed = -1
/** The current turn's work cue (spec section 6). */
let cue: CueState = NO_CUE
let warned = false
/** False where the boot line stays silent: the terminal draws no core. */
let bootSpeaks = false
/** True while /raphael setup runs, so a second one waits for it. */
let settingUp = false

/**
 * /raphael setup: the shipped script installs the Kokoro engine, steps shown as toasts; once it
 * ends the bridge starts at once, so replies speak without a restart.
 */
async function startSetup($: EngineInterface): Promise<string> {
  if (settingUp) return 'Raphael setup is already running.'
  settingUp = true
  const { lemo } = await read($, settings)
  void (async () => {
    try {
      const r = await runSetup($, lemo, step => {
        if (step !== 'Done') $.ui.toast(`Raphael setup: ${step}`)
      })
      if (!r.ok) {
        $.ui.toast(`Raphael setup stopped: ${r.reason}`)
        return
      }
      paths = await resolvePaths($, lemo)
      bridge = { p: paths }
      warned = false
      if (!(await read($, settings)).enabled) {
        $.ui.toast(`Raphael: setup finished. ${OFF_HINT}`)
        return
      }
      const up = await ensureBridge($, bridge)
      await update($, attention, () => !up)
      $.ui.toast(up ? 'Raphael: voice engine ready. Replies are spoken from now on.' : 'Raphael: setup finished, but the voice engine did not start.')
    } catch (err) {
      $.ui.toast(`Raphael setup stopped: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      settingUp = false
    }
  })()
  return 'Raphael setup started: the Lemo-Opuscar core and the Kokoro voice engine (about 350 MB). Steps show as toasts; it takes a few minutes.'
}

export async function setLook($: EngineInterface): Promise<string> {
  if (!(await read($, settings)).enabled) return 'Raphael Core is off'
  const { theme, problems } = themeColors(paletteOf(await read($, settings)))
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
  // Turned off while this line was on its way.
  if (!(await read($, settings)).enabled) return
  if (!(await read($, settings)).voice) {
    // Voice off: the caption alone, the core as idle (PRD 6.4).
    await setState($, back, caption)
    if (back === 'standby') settle($, 3500)
    return
  }
  const p = paths ?? (paths = await resolvePaths($, (await read($, settings)).lemo))
  // Pulse and subtitle start when the sound does (the player says so), not on a guess.
  const mine = play($, wav, p.windows)
  playing = mine
  await Promise.race([mine.started, $.clock.sleep(START_WAIT_MS)])
  if (playing !== mine) return
  await setState($, 'speaking', caption, { env, delayMs: OUTPUT_LAG_MS })
  settle($, OUTPUT_LAG_MS + (env.length / 30) * 1000 + 250, back)
}

async function sayClip($: EngineInterface, pick: Pick, back: CoreMode = 'standby') {
  const root = $.plugin.root.replace(/[\\/]+$/, '')
  const sep = /^[A-Za-z]:[\\/]/.test(root) ? '\\' : '/'
  // A take that names the owner (先生, 陛下, Master) is this turn's one address (spec section 3).
  if (/先生|陛下|Master/.test(pick.clip.text)) addressed = turn
  const wav = `${root}${sep}assets${sep}voice${sep}${pick.dir}${sep}${pick.id}.wav`
  await say($, wav, pick.clip.env, clipCaption(pick), back)
}

/** A clip's subtitle: the English line, the persona file's, also for a Japanese take. */
function clipCaption(pick: Pick): Caption {
  return { tag: pick.clip.tag, text: pick.clip.en ?? pick.clip.text }
}

/** The send line's caption: the clip's own, else the pack's acknowledgment (ADR-018: 《Understood》). */
function ackCaption(pick: Pick | null, pack: Settings['pack']): Caption {
  if (pick) return clipCaption(pick)
  return pack === 'persona' ? { tag: 'Understood', text: 'Understood.' } : { tag: 'Answer', text: 'Affirmative.' }
}

/** A tool call during READING: the work cue's caption, spoken when the cues setting allows (spec section 6). */
async function workCue($: EngineInterface, tool: string) {
  if ((await read($, mode)) !== 'reading') return
  const s = await read($, settings)
  const kind = cueFor(tool)
  const pick = clip(`cue_${kind}`, s.sensei, s.pack, s.address, s.tier)
  const now = performance.now()
  const { show, speak } = nextCue(cue, kind, now, s.cues && s.voice && pick !== null)
  if (!show) return
  cue = { kind, shownAt: now, spokenAt: speak ? now : cue.spokenAt }
  if (speak && pick) {
    await sayClip($, pick, 'reading')
    return
  }
  await update($, sub, () => (pick ? clipCaption(pick) : { tag: 'Notice', text: CUE_TEXT[kind] }))
}

/** One warning per session when the voice cannot be made (PRD 6.4). */
async function warn($: EngineInterface, why: string) {
  if (!(await read($, settings)).enabled) return
  await update($, attention, () => true)
  if (warned) return
  warned = true
  $.ui.toast(`Raphael: ${why}. Replies show as subtitles only.`)
}

/** The reply flow (PRD 6.2): glossary clip, or summary line rendered by Kokoro. */
async function speakReply($: EngineInterface, reply: string, mine: number) {
  const { sensei, voice, lemo, pack, address, tier } = await read($, settings)
  const hit = match(reply, sensei, pack, address, tier)
  if (hit) {
    if (mine === turn) await sayClip($, hit)
    return
  }
  // Work cues ran this turn: their ending plays while the reply line renders; the reply cuts it.
  const { cues } = await read($, settings)
  if (cue.kind && cues && voice) {
    const end = clip(cueEnding(cue.kind), sensei, pack, address, tier)
    if (end && mine === turn) void sayClip($, end, 'reading').catch(() => {})
  }
  let line: Line
  try {
    line = await summarize($, reply, pack)
  } catch {
    line = fallback(reply)
  }
  if (mine !== turn) return
  // The owner is addressed once per turn: the send line usually already did.
  const word = addressed === mine ? null : ADDRESS_WORD[address]
  const ja = sensei && line.ja ? addressJa(line.ja, word) : null
  // The subtitle is the line Raphael says (or would say, voice off), not a separate caption.
  // The subtitle is the English line, also under the Japanese voice (owner, 2026-12-10), timed with the voice.
  const caption: Caption = { tag: line.tag, text: subtitleOf(line.say) }
  if (!voice) {
    await say($, '', [], caption)
    return
  }
  try {
    bridge ??= { p: paths ?? (paths = await resolvePaths($, lemo)) }
    const r = await renderLine($, bridge, ja ?? line.say, ja ? 'jf_alpha' : 'af_heart')
    if (mine !== turn) return
    if (ja && word) addressed = mine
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
  'Usage: /raphael-spike <look | standby | reading | speaking | listening | boot | reply TEXT>',
  'look: set the theme and Voice Core backdrop',
  'standby, reading, listening: show that core state; speaking and boot: play the boot line',
  'reply [--ack] TEXT: run the reply flow on TEXT (summary, Kokoro, player); --ack plays the send line first',
  'cue TOOL: a work cue as if TOOL ran during READING (run reading first)',
].join('\n')

async function act($: EngineInterface, line: string): Promise<string> {
  const [action = '', ...rest] = line.trim().split(/\s+/)
  if (action !== 'raphael' && !(await read($, settings)).enabled) return `Raphael Core is off. ${OFF_HINT}`
  switch (action) {
    case 'look':
      return setLook($)
    case 'standby':
      cutSpeech()
      await setState($, 'standby', null)
      return 'standby'
    case 'reading':
      cue = NO_CUE
      await setState($, 'reading', ackCaption(null, (await read($, settings)).pack))
      return 'reading'
    case 'cue': {
      // As a tool call during READING: cue <tool name>.
      await workCue($, rest[0] ?? 'Read')
      const c = await read($, sub)
      return `${await read($, mode)}: ${c?.tag}: ${c?.text}`
    }
    case 'listening':
      await setState($, 'listening', { tag: 'Listening', text: 'Speak now…' })
      return 'listening'
    case 'speaking':
    case 'boot': {
      const s = await read($, settings)
      const pick = clip('boot', s.sensei, s.pack, s.address, s.tier)
      if (pick) await sayClip($, pick)
      return `boot line: ${pick?.dir}/${pick?.id}`
    }
    case 'reply': {
      const mine = ++turn
      if (rest[0] === '--ack') {
        // As a real prompt: the send line first, so the reply follows the one-address rule.
        rest.shift()
        const s = await read($, settings)
        const pick = clip('ack', s.sensei, s.pack, s.address, s.tier)
        if (pick) await sayClip($, pick, 'reading')
        await setState($, 'reading', ackCaption(pick, s.pack))
      } else {
        await setState($, 'reading', ackCaption(null, (await read($, settings)).pack))
      }
      const t = performance.now()
      await speakReply($, rest.join(' '), mine)
      const s = await read($, sub)
      return `reply spoken after ${Math.round(performance.now() - t)} ms: ${s?.tag}: ${s?.text}`
    }
    case 'raphael': {
      // The same path as /raphael, for checks: no arguments opens the band settings.
      if (rest.length === 0) {
        await openConfig($, true)
        return describe(await read($, settings))
      }
      const r = parseArgs(rest.join(' '))
      return 'error' in r ? r.error : describe(await applySettings($, r.patch))
    }
    default:
      return HELP
  }
}

/** Boot line (once per session) and the bridge warmed for the first reply, without holding the caller. */
async function wake($: EngineInterface) {
  try {
    const s = await read($, settings)
    const pick = clip('boot', s.sensei, s.pack, s.address, s.tier)
    if (pick && bootSpeaks && (await claimBoot($))) await sayClip($, pick)
    paths ??= await resolvePaths($, s.lemo)
    const b = (bridge ??= { p: paths })
    const up = await ensureBridge($, b)
    // Turned off while the bridge was starting: leave it, so it exits.
    if (!(await read($, settings)).enabled) await leaveBridge($, b)
    else if (!up) await warn($, 'voice engine not installed (type /raphael setup)')
  } catch (err) {
    await warn($, err instanceof Error ? err.message : String(err))
  }
}

/** The master switch (ADR-024), run after the setting changed: the whole mod comes up, or goes quiet. */
async function setPower($: EngineInterface, on: boolean) {
  turn++ // drops a reply line still rendering
  cue = NO_CUE
  cutSpeech()
  await setState($, 'standby', null)
  if (on) {
    await setLook($)
    void wake($)
  } else {
    // The owner asked for it, which is the only time a clear is right: it drops whatever theme stands.
    await $.theme.clear()
    if (bridge) await leaveBridge($, bridge)
  }
  $.ui.invalidate('ui.render')
}

/** Saves a settings change and applies it at once (PRD 6.3). */
async function applySettings($: EngineInterface, patch: Partial<Settings>): Promise<Settings> {
  const before = await read($, settings)
  const next = coerce({ ...before, ...patch })
  await update($, settings, () => next)
  await $.store.set(STORE_KEY, next)
  if (next.tier !== before.tier && next.enabled === before.enabled) await setLook($)
  if (!next.voice) cutSpeech()
  if (next.lemo !== before.lemo) {
    // A new voice folder: stop the running bridge so the next line starts one from there.
    if (bridge) await $.fs.write(`${queueDir(bridge)}${paths?.windows ? String.fromCharCode(92) : '/'}stop`, '').catch(() => {})
    paths = undefined
    bridge = undefined
  }
  if (next.enabled !== before.enabled) await setPower($, next.enabled)
  return next
}

/** Opens or closes the settings panel in Raphael's band above the prompt (like the effortless band's cog). */
async function openConfig($: EngineInterface, open: boolean) {
  await update($, configOpen, () => open)
  $.ui.invalidate('ui.render')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const name = e.cwd.split(/[\\/]/).filter(Boolean).at(-1) ?? 'claude'
    await update($, project, () => name)
    let stored: unknown
    try {
      stored = await $.store.get(STORE_KEY)
    } catch {
      // nothing stored yet: the defaults stand
    }
    await update($, settings, () => coerce(stored))
    await setLook($)
    await $.command.register({
      name: 'raphael',
      description: 'Raphael settings: on or off, voice, Call me Sensei, address, motion, Skill Tier, core side, voice pack, work cues, voice folder',
      argumentHint: 'on|off, setup, voice|sensei|motion|cues on|off, address sensei|emperor|none, tier great-sage|raphael, side right|left, pack persona|launcher, path <folder>|auto',
    })
    await $.command.register({
      name: 'raphael-spike',
      description: 'Raphael Core checks: theme, core states, voice',
      argumentHint: 'look | standby | reading | listening | boot | reply TEXT',
    })
    await $.tool.register({
      name: 'spike',
      description: 'Raphael Core checks. action: look | standby | reading | speaking | listening | boot | "reply <text>" | "raphael [setting value]".',
      inputSchema: { type: 'object', properties: { action: { type: 'string' } }, required: ['action'] },
      isDeferred: false,
    })
    const r = await next(e)
    bootSpeaks = e.surface !== 'terminal'
    if ((await read($, settings)).enabled) void wake($)
    return r
  })

  // Claude closing, /clear, or the mod turned off (`unload`): speech cut, and this session
  // leaves the bridge, which exits once no session uses it (bridge.ts).
  on('session.end', async ($, e, next) => {
    cutSpeech()
    if (bridge) await leaveBridge($, bridge)
    return next(e)
  })

  // A sent prompt: speech cut off, the launcher's affirmative, READING while Claude responds (ADR-013).
  on('prompt.submit', async ($, e, next) => {
    const main = (e as { agentId?: string }).agentId === undefined
    const s = await read($, settings)
    if (s.enabled && main && !e.text.trimStart().startsWith('/')) {
      turn++
      cue = NO_CUE
      const pick = (taskLike(e.text) ? clip('task_ack', s.sensei, s.pack, s.address, s.tier) : null) ?? clip('ack', s.sensei, s.pack, s.address, s.tier)
      if (pick) await sayClip($, pick, 'reading')
      await setState($, 'reading', ackCaption(pick, s.pack))
    }
    return next(e)
  })

  // Work cues while Claude works: caption, and voice unless cues are off (spec section 6).
  on('tool.call', async ($, e, next) => {
    void workCue($, e.tool).catch(() => {})
    return next(e)
  })

  // The reply is done: speak it (PRD 6.2), without holding the turn.
  on('turn.complete', async ($, e, next) => {
    const r = await next(e)
    const ended = e as { agentId?: string; answer?: string; isAborted?: boolean }
    if (ended.agentId !== undefined || !(await read($, settings)).enabled) return r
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

  // /raphael alone opens the settings in Raphael's band; /raphael <name> <value> changes one at once.
  on('command.run', { command: 'raphael' }, async ($, e) => {
    const args = e.args.trim()
    if (!args) {
      await openConfig($, true)
      return { text: describe(await read($, settings)) }
    }
    if (args.toLowerCase() === 'setup') return { text: await startSetup($) }
    const r = parseArgs(args)
    if ('error' in r) return { text: r.error === USAGE ? USAGE : `${r.error}. ${USAGE}` }
    return { text: describe(await applySettings($, r.patch)) }
  })

  on('command.run', { command: 'raphael-spike' }, async ($, e) => ({ text: await act($, e.args) }))

  on('tool.run', { tool: 'mcp__raphael-core__spike' as never }, async ($, e: unknown) => ({
    result: await act($, (e as { action?: string }).action ?? ''),
  }))

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    if (e.props.scene !== SCENE) return next(e)
    const { Svg } = $.ui.resolve(e)
    const m = await read($, mode)
    const s = await read($, speech)
    const cfg = await read($, settings)
    if (!cfg.enabled) return next(e)
    const source = sceneSvg(PALETTES[paletteOf(cfg)], { mode: m, env: s?.env, delayMs: s?.delayMs, clock: clock(), layout: cfg.side, motion: cfg.motion })
    return <Svg source={source} alt={`Raphael voice core, ${m}`} />
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || (e.surface !== 'desktop' && e.surface !== 'mobile')) return next(e)
    const { Box, Text, Button, Select, Input, Svg } = $.ui.resolve(e)
    const s = await read($, settings)
    const P = PALETTES[paletteOf(s)]
    if (await read($, configOpen)) {
      // The settings in place of the HUD: one field style throughout (label and a chip),
      // two even columns so labels and values line up, the folder on its own row.
      const onOff = [{ value: 'on', label: 'On' }, { value: 'off', label: 'Off' }]
      const flag = (k: 'voice' | 'sensei' | 'motion' | 'cues', label: string) => (
        <Select key={k} label={label} value={s[k] ? 'on' : 'off'} options={onOff} onSelect={v => void applySettings($, { [k]: v === 'on' })} />
      )
      const col = (key: string, child: unknown) => (
        <Box key={key} width="50%">
          {child as never}
        </Box>
      )
      const row = (key: string, a: unknown, b: unknown) => (
        <Box key={key} flexDirection="row">
          {col(`${key}-a`, a)}
          {col(`${key}-b`, b)}
        </Box>
      )
      return (
        <Box flexDirection="column" borderStyle="round" borderColor={P.lineSoft} paddingX={1}>
          <Box key="cfg-head" flexDirection="row" alignItems="center" marginBottom={1}>
            <Text mono color={P.hot}>RAPHAEL // CONFIG</Text>
            <Box flexGrow={1} />
            <Button key="cfg-close" role="dismiss" label="Close settings" onPress={() => void openConfig($, false)} />
          </Box>
          <Box key="r-power" flexDirection="row">
            {col(
              'r-power-a',
              <Select
                key="enabled"
                label="Raphael Core"
                value={s.enabled ? 'on' : 'off'}
                options={onOff}
                onSelect={v => {
                  void applySettings($, { enabled: v === 'on' })
                  if (v !== 'on') $.ui.toast(`Raphael Core is off. ${OFF_HINT}`)
                }}
              />,
            )}
          </Box>
          {row('r-voice', flag('voice', 'Voice'), flag('cues', 'Work cues spoken'))}
          {row(
            'r-address',
            flag('sensei', 'Call me Sensei'),
            <Select
              key="address"
              label="Raphael calls you"
              value={s.address}
              options={(['sensei', 'emperor', 'none'] as const).map(value => ({ value, label: ADDRESS_LABEL[value] }))}
              onSelect={v => void applySettings($, { address: v === 'emperor' || v === 'none' ? v : 'sensei' })}
            />,
          )}
          {row(
            'r-pack',
            <Select
              key="pack"
              label="Voice pack"
              value={s.pack}
              options={[{ value: 'persona', label: 'Persona' }, { value: 'launcher', label: 'Launcher (earlier lines)' }]}
              onSelect={v => void applySettings($, { pack: v === 'launcher' ? 'launcher' : 'persona' })}
            />,
            flag('motion', 'Motion'),
          )}
          {row(
            'r-look',
            <Select
              key="tier"
              label="Skill Tier"
              value={s.tier}
              options={[{ value: 'great-sage', label: 'Great Sage (teal)' }, { value: 'raphael', label: 'Raphael (gold)' }]}
              onSelect={v => void applySettings($, { tier: v === 'great-sage' ? 'great-sage' : 'raphael' })}
            />,
            <Select
              key="side"
              label="Core side"
              value={s.side}
              options={[{ value: 'right', label: 'Right margin' }, { value: 'left', label: 'Left margin' }]}
              onSelect={v => void applySettings($, { side: v === 'left' ? 'left' : 'right' })}
            />,
          )}
          <Box key="r-folder" marginTop={1}>
            <Input
              key="lemo"
              label="Voice folder"
              placeholder="auto: LEMO_OPUSCAR_HOME or ~/lemo-opuscar"
              value={s.lemo}
              submitLabel="Save"
              onSubmit={v => void applySettings($, { lemo: v.trim().toLowerCase() === 'auto' ? '' : v.trim() })}
            />
          </Box>
        </Box>
      )
    }
    if (!s.enabled) return next(e)
    const source = hudSvg(P, {
      motion: s.motion,
      mode: await read($, mode),
      project: await read($, project),
      sub: await read($, sub),
      attention: await read($, attention),
    })
    // The HUD shrinks to the band's width and the cog keeps its own: at a fixed 960 px the HUD
    // pushed the cog past the band's edge. The cog follows effortless: drawn in the flow, a blank
    // button in an absolute layer over it takes the click, and an empty absolute child makes the
    // box positioned so it paints over the art.
    return (
      <Box flexDirection="row" alignItems="center">
        <Box key="hud-art" flexGrow={1} flexShrink={1} minWidth={0} width={0}>
          <Svg source={source} alt="Raphael status" />
        </Box>
        <Box key="hud-actions" flexShrink={0} flexDirection="row" alignItems="center" marginLeft={1}>
          <Box position="absolute" top={0} left={0} />
          <Box key="hud-cog" position="relative" alignItems="center" justifyContent="center" paddingX={1}>
            <Svg source={cogSvg(P.line)} alt="Raphael settings" width={16} height={16} />
            <Box position="absolute" top={0} bottom={0} left={0} right={0} alignItems="center" justifyContent="center">
              <Button key="hud-settings" plain label="   " onPress={() => void openConfig($, true)} />
            </Box>
          </Box>
        </Box>
      </Box>
    )
  })
}
