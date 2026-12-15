import { createClient, type SupportedStorage } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const REMEMBER_STORAGE_KEY = 'mira:remember'

export function setRememberMe(remember: boolean): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(REMEMBER_STORAGE_KEY, remember ? 'true' : 'false')
}

export function getRememberMe(): boolean {
  if (typeof window === 'undefined') return true
  return window.localStorage.getItem(REMEMBER_STORAGE_KEY) !== 'false'
}

const authStorage: SupportedStorage = {
  getItem(key: string): string | null {
    if (typeof window === 'undefined') return null
    const target = getRememberMe() ? window.localStorage : window.sessionStorage
    return target.getItem(key)
  },
  setItem(key: string, value: string): void {
    if (typeof window === 'undefined') return
    if (getRememberMe()) {
      window.localStorage.setItem(key, value)
      window.sessionStorage.removeItem(key)
    } else {
      window.sessionStorage.setItem(key, value)
      window.localStorage.removeItem(key)
    }
  },
  removeItem(key: string): void {
    if (typeof window === 'undefined') return
    window.localStorage.removeItem(key)
    window.sessionStorage.removeItem(key)
  },
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Variáveis de ambiente do Supabase não configuradas. Defina VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no arquivo .env.',
  )
}

export const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
  auth: {
    storage: authStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
