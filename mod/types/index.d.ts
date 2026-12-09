export type Fps = 0 | 15 | 30

declare module 'claude-code' {
  interface PluginState {
    'rafael-core': {
      level: Shaped<number>
      fps: Shaped<Fps>
      origins: Shaped<Record<string, number>>
      log: Shaped<string[]>
    }
  }
}
