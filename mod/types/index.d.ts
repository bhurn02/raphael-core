export type CoreMode = 'standby' | 'reading' | 'speaking' | 'listening'
export type Caption = { tag: string; text: string }
export type Speech = { env: number[]; delayMs: number }
export type RaphaelSettings = {
  voice: boolean
  sensei: boolean
  motion: boolean
  palette: 'gold' | 'teal'
  side: 'right' | 'left'
  lemo: string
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
    }
  }
}
