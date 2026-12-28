import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { getProfile, signOut as apiSignOut, type Profile } from '../api'
import { AuthContext, type AuthContextValue } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profileState, setProfileState] = useState<{
    userId: string
    data: Profile | null
  } | null>(null)
  const [isSessionReady, setIsSessionReady] = useState(false)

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
    if (!isSessionReady || !userId) return

    let cancelled = false

    getProfile(userId)
      .then((loadedProfile) => {
        if (cancelled) return
        setProfileState({ userId, data: loadedProfile })
      })
      .catch(() => {
        if (cancelled) return
        setProfileState({ userId, data: null })
      })

    return () => {
      cancelled = true
    }
  }, [isSessionReady, userId])

  const refreshProfile = useCallback(async () => {
    if (!userId) return null
    const loadedProfile = await getProfile(userId)
    setProfileState({ userId, data: loadedProfile })
    return loadedProfile
  }, [userId])

  const signOut = useCallback(async () => {
    await apiSignOut()
    setProfileState(null)
  }, [])

  const isProfileReady = !userId || profileState?.userId === userId
  const profile =
    userId && profileState?.userId === userId ? profileState.data : null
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
