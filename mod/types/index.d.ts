export type CoreMode = 'standby' | 'reading' | 'speaking' | 'listening'
export type Caption = { tag: string; text: string }
export type Speech = { env: number[]; delayMs: number }

declare module 'claude-code' {
  interface PluginState {
    'rafael-core': {
      mode: Shaped<CoreMode>
      sub: Shaped<Caption | null>
      speech: Shaped<Speech | null>
      project: Shaped<string>
      attention: Shaped<boolean>
    }
  }
}
