import type { ThemeMode } from './types'

export const THEME_STORAGE_KEY = 'mira:theme'

export function parseThemeMode(raw: unknown): ThemeMode | null {
  if (raw === 'light' || raw === 'dark') {
    return raw
  }
  return null
}

export function readStoredTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    return parseThemeMode(stored) ?? 'light'
  } catch {
    return 'light'
  }
}

export function writeStoredTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function applyThemeToDocument(theme: ThemeMode): void {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
}
