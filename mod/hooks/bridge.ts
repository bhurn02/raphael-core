// The Kokoro bridge, kept warm for the session (ADR-016): started once, answered
// through request files in the plugin's data folder. A bridge another load of the
// mod started is reused while its heartbeat is fresh. Each session joins it as a
// client (clients/<session>.json with Claude's pid) and leaves at session end; the
// bridge exits once no client is left, and only one serves a queue (owner.json).

import type { EngineInterface } from 'claude-code'

import type { Paths } from './paths'

export type Render = { wav: string; env: number[]; seconds: number }
export type BridgeState = { p: Paths; starting?: Promise<boolean>; settled?: boolean; client?: string }

const file = (b: BridgeState, name: string) => {
  const sep = b.p.windows ? String.fromCharCode(92) : '/'
  return `${b.p.data}${sep}bridge${sep}${name}`
}

export const queueDir = (b: BridgeState) => file(b, '').replace(/[\/]$/, '')

/** Writes this session's client file, so the bridge stays while the session lives. */
export async function joinBridge($: EngineInterface, b: BridgeState): Promise<void> {
  const env = await $.process.hookEnv()
  const id = (env.CLAUDE_CODE_SESSION_ID ?? 'session').replace(/[^A-Za-z0-9_-]/g, '')
  const pid = Number(env.CLAUDE_PID) || 0
  b.client = file(b, `clients${b.p.windows ? String.fromCharCode(92) : '/'}${id}.json`)
  await $.fs.write(b.client, JSON.stringify({ pid }))
}

/**
 * Removes this session's client file; the bridge exits soon after if no session is left.
 * Engines without `$.fs.remove` (Claude Code 2.1.330) get `{"pid": -1}` instead, which the
 * bridge drops as a client that has left.
 */
export async function leaveBridge($: EngineInterface, b: BridgeState): Promise<void> {
  if (b.client) {
    const client = b.client
    try {
      await ($.fs as typeof $.fs & { remove(path: string): Promise<void> }).remove(client)
    } catch {
      await $.fs.write(client, JSON.stringify({ pid: -1 })).catch(() => {})
    }
  }
  b.client = undefined
}

/** True while a bridge answers: its heartbeat is under 6 s old. */
export async function bridgeAlive($: EngineInterface, b: BridgeState): Promise<boolean> {
  try {
    const beat = JSON.parse(await $.fs.read(file(b, 'ready.json'))) as { at?: number }
    return typeof beat.at === 'number' && Date.now() / 1000 - beat.at < 6
  } catch {
    return false
  }
}

/**
 * Starts the bridge unless one already runs; resolves once it is ready (or not, in 20 s).
 * A live heartbeat answers at once; a finished start whose bridge has since stopped
 * (idle exit, or another session's bridge) is dropped so a new one starts.
 */
export async function ensureBridge($: EngineInterface, b: BridgeState): Promise<boolean> {
  if (await bridgeAlive($, b)) return true
  if (b.settled) {
    b.starting = undefined
    b.settled = false
  }
  b.starting ??= (async () => {
    if (!b.client) await joinBridge($, b)
    if (await bridgeAlive($, b)) return true
    if (!(await $.fs.exists(b.p.kokoroPython))) return false
    const argv = [b.p.kokoroPython, b.p.bridge, 'serve', '--model-dir', b.p.modelDir, '--dir', queueDir(b)]
    if (await $.fs.exists(b.p.jaPython)) argv.push('--ja-python', b.p.jaPython)
    // A start that finds a bridge still stopping (owner.json held) ends at once: try again.
    for (let attempt = 0; attempt < 3; attempt++) {
      let ended = false
      const child = $.process.spawn({ argv })
      void (async () => {
        try {
          for await (const _ of child) {
            // drained so the child never blocks on a full pipe
          }
        } catch {
          // the child ended; the heartbeat tells the next call
        }
        ended = true
      })()
      for (let i = 0; i < 100 && !ended; i++) {
        if (await bridgeAlive($, b)) return true
        await $.clock.sleep(200)
      }
      if (await bridgeAlive($, b)) return true
      if (!ended) return false
      await $.clock.sleep(1000)
    }
    return false
  })().finally(() => {
    b.settled = true
  })
  return b.starting
}

/** Renders one line; rejects with the bridge's reason or a timeout. */
export async function renderLine($: EngineInterface, b: BridgeState, text: string, voice: string, timeoutMs = 20000): Promise<Render> {
  if (!(await ensureBridge($, b))) throw new Error('voice bridge not running (Kokoro venv or model not found)')
  const id = `r${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`
  await $.fs.write(file(b, `${id}.req.json`), JSON.stringify({ text, voice }))
  const res = file(b, `${id}.res.json`)
  for (let waited = 0; waited < timeoutMs; waited += 60) {
    if (await $.fs.exists(res)) {
      const r = JSON.parse(await $.fs.read(res)) as Render & { error?: string }
      if (r.error) throw new Error(r.error)
      return r
    }
    await $.clock.sleep(60)
  }
  throw new Error(`voice bridge took over ${Math.round(timeoutMs / 1000)} s`)
}
