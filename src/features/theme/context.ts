import { createContext, useContext } from 'react'
import type { ThemeContextValue } from './types'

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme deve ser utilizado dentro de ThemeProvider.')
  }
  return ctx
}
