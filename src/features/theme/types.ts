export type ThemeMode = 'light' | 'dark'

export interface ThemeContextValue {
  theme: ThemeMode
  setTheme: (next: ThemeMode) => void
  toggleTheme: () => void
  isSyncing: boolean
  syncWarning: string | null
  dismissSyncWarning: () => void
}
