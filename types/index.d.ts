export type ThemeId = string

declare module 'claude-code' {
  interface PluginState {
    'theme-switcher': { choice: ThemeId; isOpen: boolean }
  }
}
