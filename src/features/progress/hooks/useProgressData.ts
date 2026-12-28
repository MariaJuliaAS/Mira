import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/features/auth/context/AuthContext'
import { getTodayInTimezone } from '@/features/planning/utils'
import { fetchProgressSnapshot } from '../api'
import type { ProgressSnapshot } from '../types'

const EMPTY_SNAPSHOT: ProgressSnapshot = {
  sessions: [],
  goalHistory: [],
  goals: [],
  finishedBooks: [],
}

export function useProgressData() {
  const { profile } = useAuth()
  const todayIso = useMemo(() => getTodayInTimezone(profile?.timezone), [profile?.timezone])

  const [snapshot, setSnapshot] = useState<ProgressSnapshot>(EMPTY_SNAPSHOT)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    fetchProgressSnapshot()
      .then((data) => {
        if (!active) return
        setSnapshot(data)
        setError(null)
        setIsLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : 'Não foi possível carregar seu progresso.',
        )
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const refetch = useCallback(() => {
    setIsLoading(true)
    setError(null)
    setReloadKey((prev) => prev + 1)
  }, [])

  return {
    ...snapshot,
    todayIso,
    isLoading,
    error,
    refetch,
  }
}
