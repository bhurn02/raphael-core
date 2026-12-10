export type CoreMode = 'standby' | 'reading' | 'speaking' | 'listening'
/** `text` is the line heard, in English; a Japanese line shows its English translation (owner, 2026-12-10). */
export type Caption = { tag: string; text: string }
export type Speech = { env: number[]; delayMs: number }
export type RaphaelSettings = {
  voice: boolean
  sensei: boolean
  motion: boolean
  palette: 'gold' | 'teal'
  side: 'right' | 'left'
  lemo: string
  /** Which lines Raphael speaks: the persona's (ADR-018) or the earlier launcher lines. */
  pack: 'persona' | 'launcher'
  /** Work cues spoken while Claude works; off, captions only. */
  cues: boolean
  /** How the Japanese voice addresses the owner: 先生 or 陛下. */
  address: 'sensei' | 'emperor'
}

declare module 'claude-code' {
  interface PluginState {
    'raphael-core': {
      mode: Shaped<CoreMode>
      sub: Shaped<Caption | null>
      speech: Shaped<Speech | null>
      project: Shaped<string>
      attention: Shaped<boolean>
      settings: Shaped<RaphaelSettings>
      configOpen: Shaped<boolean>
    }
  }
}
