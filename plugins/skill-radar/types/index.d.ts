export type Status = 'waiting' | 'ranked' | 'failed'
export type Pick = { name: string; fit: number }

declare module 'claude-code' {
  interface PluginState {
    'skill-radar': { picks: Pick[]; status: Status }
  }
}
