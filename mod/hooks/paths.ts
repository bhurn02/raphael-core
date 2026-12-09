// Where the voice lives on this machine. Machine paths are settings (rule 2.3):
// Phase 4 lets the owner set them; until then they follow lemo-opuscar's own
// convention, LEMO_OPUSCAR_HOME or ~/lemo-opuscar, read from the environment.

import type { EngineInterface } from 'claude-code'

export type Paths = {
  windows: boolean
  /** Python of the Kokoro venv (kokoro_onnx, numpy, soundfile). */
  kokoroPython: string
  /** Python of the Japanese venv (misaki, pyopenjtalk-plus). */
  jaPython: string
  /** Folder holding kokoro-v1.0.onnx and voices-v1.0.bin. */
  modelDir: string
  /** The bridge script shipped with the mod. */
  bridge: string
  /** This plugin's data folder; the bridge queue and renders live under it. */
  data: string
}

export const isWindows = (root: string) => /^[A-Za-z]:[\\/]/.test(root)

export function layout(base: string, windows: boolean, root: string, data: string): Paths {
  const sep = windows ? '\\' : '/'
  const join = (...p: string[]) => p.join(sep)
  const py = (venv: string) => (windows ? join(base, venv, 'Scripts', 'python.exe') : join(base, venv, 'bin', 'python'))
  return {
    windows,
    kokoroPython: py('.venv'),
    jaPython: py('.venv-ja'),
    modelDir: join(base, 'core', 'tts'),
    bridge: join(root.replace(/[\\/]+$/, ''), 'bridge', 'raphael_bridge.py'),
    data: data.replace(/[\\/]+$/, ''),
  }
}

/** `lemo` is the owner's folder setting; empty, it is found from the environment. */
export async function resolvePaths($: EngineInterface, lemo = ''): Promise<Paths> {
  const root = $.plugin.root
  const windows = isWindows(root)
  const env = await $.process.hookEnv()
  const data = env.CLAUDE_PLUGIN_DATA ?? `${root}/.data`
  if (lemo) return layout(lemo.replace(/[\\/]+$/, ''), windows, root, data)
  const probe = windows
    ? ['cmd.exe', '/d', '/c', 'if defined LEMO_OPUSCAR_HOME (echo %LEMO_OPUSCAR_HOME%) else (echo %USERPROFILE%\\lemo-opuscar)']
    : ['sh', '-c', 'printf %s "${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}"']
  const r = await $.process.run(probe, { timeoutMs: 5000 })
  return layout(r.stdout.trim(), windows, root, data)
}
