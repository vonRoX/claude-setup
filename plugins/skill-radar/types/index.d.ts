export type Status = 'waiting' | 'ranked' | 'failed'
export type Pick = { name: string; fit: number; hint?: string; from?: string }

declare module 'claude-code' {
  interface PluginState {
    'skill-radar': { picks: Pick[]; status: Status }
  }
}
