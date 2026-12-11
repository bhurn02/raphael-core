// /raphael setup (ADR-022, amended 2026-12-11): runs the setup script shipped in the mod, which
// clones the Lemo-Opuscar core and installs the Kokoro engine. It runs only when the owner types
// the command (rule 2.1: the mod never downloads on its own), streams its steps, and resolves
// with how it ended. setup.ps1 on Windows, setup.sh on macOS and Linux.

import type { EngineInterface } from 'claude-code'

export type SetupResult = { ok: true } | { ok: false; reason: string }

/** The `== Step` lines the script prints, in order, from one piece of its output. */
export function stepsIn(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map(l => /^== (.+)$/.exec(l.trim())?.[1]?.trim())
    .filter((s): s is string => !!s)
}

/** The last line the script wrote before it failed, for the toast. */
export function failureLine(output: string): string {
  const lines = output
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('At ') && !l.startsWith('+ ') && !/^(CategoryInfo|FullyQualifiedErrorId)/.test(l))
  return (lines.at(-1) ?? 'setup failed').slice(0, 200)
}

/** The command line for the shipped script: setup.ps1 on Windows, setup.sh on macOS and Linux. */
export function setupArgv(root: string, voiceDir: string): string[] {
  const base = root.replace(/[\\/]+$/, '')
  if (!/^[A-Za-z]:[\\/]/.test(base)) {
    return ['sh', `${base}/setup.sh`, '--kokoro', ...(voiceDir ? ['--voice-dir', voiceDir] : [])]
  }
  return [
    'powershell.exe', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
    '-File', `${base}\\setup.ps1`, '-Kokoro', ...(voiceDir ? ['-VoiceDir', voiceDir] : []),
  ]
}

export async function runSetup(
  $: EngineInterface,
  voiceDir: string,
  onStep: (step: string) => void,
): Promise<SetupResult> {
  const child = $.process.spawn({ argv: setupArgv($.plugin.root, voiceDir) })
  let output = ''
  try {
    for await (const { text } of child) {
      output = (output + text).slice(-8000)
      for (const step of stepsIn(text)) onStep(step)
    }
    const end = await child.result
    return end.code === 0 ? { ok: true } : { ok: false, reason: failureLine(output) }
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : String(err) }
  }
}
