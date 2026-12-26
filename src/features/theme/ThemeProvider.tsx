import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useAuth } from '@/features/auth/context/AuthContext'
import { fetchUserThemePreference, saveUserThemePreference } from './api'
import { ThemeSyncToast } from './components/ThemeSyncToast'
import { ThemeContext } from './context'
import {
  applyThemeToDocument,
  readStoredTheme,
  writeStoredTheme,
} from './storage'
import type { ThemeContextValue, ThemeMode } from './types'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id ?? null

  const [theme, setThemeState] = useState<ThemeMode>(readStoredTheme)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncWarning, setSyncWarning] = useState<string | null>(null)

  useEffect(() => {
    applyThemeToDocument(theme)
  }, [theme])

  useEffect(() => {
    if (!userId) return

    let cancelled = false

    fetchUserThemePreference(userId)
      .then((accountTheme) => {
        if (cancelled) return
        const resolved: ThemeMode = accountTheme ?? 'light'
        setThemeState(resolved)
        writeStoredTheme(resolved)
        applyThemeToDocument(resolved)
      })
      .catch(() => {
        // Silently keep local theme if initial account fetch fails
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  const setTheme = useCallback(
    (next: ThemeMode) => {
      setThemeState(next)
      writeStoredTheme(next)
      applyThemeToDocument(next)
      setSyncWarning(null)

      if (!userId) return

      setIsSyncing(true)
      saveUserThemePreference(userId, next)
        .catch((error) => {
          setSyncWarning(
            error instanceof Error
              ? error.message
              : 'Não foi possível sincronizar o tema na sua conta agora. A preferência foi mantida neste dispositivo.',
          )
        })
        .finally(() => {
          setIsSyncing(false)
        })
    },
    [userId],
  )

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [theme, setTheme])

  const dismissSyncWarning = useCallback(() => {
    setSyncWarning(null)
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      isSyncing,
      syncWarning,
      dismissSyncWarning,
    }),
    [theme, setTheme, toggleTheme, isSyncing, syncWarning, dismissSyncWarning],
  )

  return (
    <ThemeContext.Provider value={value}>
      {children}
      <ThemeSyncToast message={syncWarning} onDismiss={dismissSyncWarning} />
    </ThemeContext.Provider>
  )
}
