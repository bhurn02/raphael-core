// Plays a WAV through the OS (ADR-011): the app's own player is silent on Windows.

import type { EngineInterface } from 'claude-code'

export function playerArgv(wav: string, windows: boolean, mac = false): { argv: string[]; input?: string } {
  if (windows) {
    return {
      // Loads the clip first, then prints `go` the moment playback begins, so the pulse and the
      // subtitle start with the sound rather than after a guessed powershell start-up.
      argv: [
        'powershell.exe',
        '-NoProfile',
        '-NonInteractive',
        '-Command',
        "$p=[Console]::In.ReadLine();$s=New-Object Media.SoundPlayer $p;$s.Load();[Console]::Out.WriteLine('go');[Console]::Out.Flush();$s.PlaySync()",
      ],
      input: wav + '\n',
    }
  }
  if (mac) return { argv: ['sh', '-c', 'echo go; exec afplay "$1"', 'raphael-play', wav] }
  return { argv: ['sh', '-c', 'echo go; paplay "$1" 2>/dev/null || aplay -q "$1"', 'raphael-play', wav] }
}

/** One playing clip: `started` when the sound begins (the player's `go`, or its end), `stop()` cuts it off. */
export type Playing = { started: Promise<void>; done: Promise<void>; stop: () => void }

export function play($: EngineInterface, wav: string, windows: boolean): Playing {
  const { argv, input } = playerArgv(wav, windows)
  const child = $.process.spawn(input === undefined ? { argv } : { argv, input })
  let begin = () => {}
  const started = new Promise<void>(r => (begin = r))
  const done = (async () => {
    try {
      for await (const chunk of child) {
        if (chunk.stream === 'stdout' && chunk.text.includes('go')) begin()
      }
    } catch {
      // stopped or failed: either way the clip is over
    }
    begin()
  })()
  return { started, done, stop: () => void child.return(undefined as never).catch(() => {}) }
}
