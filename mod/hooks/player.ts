// Plays a WAV through the OS (ADR-011): the app's own player is silent on Windows.

import type { EngineInterface } from 'claude-code'

export function playerArgv(wav: string, windows: boolean, mac = false): { argv: string[]; input?: string } {
  if (windows) {
    return {
      argv: ['powershell.exe', '-NoProfile', '-NonInteractive', '-Command', '$p=[Console]::In.ReadLine();(New-Object Media.SoundPlayer $p).PlaySync()'],
      input: wav + '\n',
    }
  }
  if (mac) return { argv: ['afplay', wav] }
  return { argv: ['sh', '-c', 'paplay "$1" 2>/dev/null || aplay -q "$1"', 'raphael-play', wav] }
}

/** One playing clip; `stop()` cuts it off (a new prompt while Raphael speaks). */
export type Playing = { done: Promise<void>; stop: () => void }

export function play($: EngineInterface, wav: string, windows: boolean): Playing {
  const { argv, input } = playerArgv(wav, windows)
  const child = $.process.spawn(input === undefined ? { argv } : { argv, input })
  const done = (async () => {
    try {
      for await (const _ of child) {
        // the player prints nothing worth keeping
      }
    } catch {
      // stopped or failed: either way the clip is over
    }
  })()
  return { done, stop: () => void child.return(undefined as never).catch(() => {}) }
}
