import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { getProfile, signOut as apiSignOut, type Profile } from '../api'

interface AuthContextValue {
  session: Session | null
  user: User | null
  profile: Profile | null
  isLoading: boolean
  refreshProfile: () => Promise<Profile | null>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isSessionReady, setIsSessionReady] = useState(false)
  const [isProfileReady, setIsProfileReady] = useState(false)

  useEffect(() => {
    let active = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return
        setSession(data.session)
        setIsSessionReady(true)
      })
      .catch(() => {
        if (!active) return
        setSession(null)
        setIsSessionReady(true)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setIsSessionReady(true)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const userId = session?.user.id ?? null

  useEffect(() => {
    if (!isSessionReady) return

    if (!userId) {
      setProfile(null)
      setIsProfileReady(true)
      return
    }

    let cancelled = false
    setIsProfileReady(false)

    getProfile(userId)
      .then((loadedProfile) => {
        if (cancelled) return
        setProfile(loadedProfile)
        setIsProfileReady(true)
      })
      .catch(() => {
        if (cancelled) return
        setProfile(null)
        setIsProfileReady(true)
      })

    return () => {
      cancelled = true
    }
  }, [isSessionReady, userId])

  const refreshProfile = useCallback(async () => {
    if (!userId) return null
    const loadedProfile = await getProfile(userId)
    setProfile(loadedProfile)
    return loadedProfile
  }, [userId])

  const signOut = useCallback(async () => {
    await apiSignOut()
    setProfile(null)
  }, [])

  const isLoading = !isSessionReady || (Boolean(userId) && !isProfileReady)

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      isLoading,
      refreshProfile,
      signOut,
    }),
    [session, profile, isLoading, refreshProfile, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider.')
  }
  return ctx
}
