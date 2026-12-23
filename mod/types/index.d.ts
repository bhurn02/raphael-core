export type CoreMode = 'standby' | 'reading' | 'speaking' | 'listening'
/** `text` is the line heard, in English; a Japanese line shows its English translation (owner, 2026-12-10). */
export type Caption = { tag: string; text: string }
export type Speech = { env: number[]; delayMs: number }
export type RaphaelSettings = {
  /** The whole mod (ADR-024): off, no theme, core, band or voice until `/raphael on`. */
  enabled: boolean
  voice: boolean
  sensei: boolean
  motion: boolean
  /** Skill Tier (ADR-020): Great Sage (teal, "Affirmative") or Raphael (gold, 了解); sets the palette and some lines. */
  tier: 'great-sage' | 'raphael'
  side: 'right' | 'left'
  lemo: string
  /** Which lines Raphael speaks: the persona's (ADR-018) or the earlier launcher lines. */
  pack: 'persona' | 'launcher'
  /** Work cues spoken while Claude works; off, captions only. */
  cues: boolean
  /** How the owner is addressed: the Japanese voice says 先生 or 陛下, the English voice Master; `none`, never. */
  address: 'sensei' | 'emperor' | 'none'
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
      /** The boot line played in this session; kept across reloads so a reload does not speak it again. */
      booted: Shaped<boolean>
    }
  }
}
