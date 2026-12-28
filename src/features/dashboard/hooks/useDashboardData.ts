import { useCallback, useEffect, useMemo, useState } from 'react'
import { updateActivityStatus } from '@/features/planning/api'
import { fetchDashboardSnapshot } from '../api'
import type { DashboardSnapshot } from '../types'
import {
  buildDashboardViewModel,
  getCurrentLocalTimeHHMM,
  getLocalTodayIso,
} from '../utils'

export function useDashboardData() {
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busyActivityId, setBusyActivityId] = useState<string | null>(null)
  const [todayIso, setTodayIso] = useState(getLocalTodayIso)

  const reload = useCallback(async () => {
    const currentToday = getLocalTodayIso()
    setTodayIso(currentToday)
    setIsLoading(true)
    setError(null)
    try {
      const data = await fetchDashboardSnapshot(currentToday)
      setSnapshot(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível carregar o Dashboard.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const currentToday = getLocalTodayIso()
    fetchDashboardSnapshot(currentToday)
      .then((data) => {
        if (!active) return
        setTodayIso(currentToday)
        setSnapshot(data)
        setError(null)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : 'Não foi possível carregar o Dashboard.',
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const completeActivity = useCallback(
    async (activityId: string) => {
      setBusyActivityId(activityId)
      setActionError(null)
      try {
        await updateActivityStatus(activityId, 'completed')
        await reload()
      } catch (err) {
        setActionError(
          err instanceof Error
            ? err.message
            : 'Não foi possível concluir a atividade.',
        )
      } finally {
        setBusyActivityId(null)
      }
    },
    [reload],
  )

  const cancelActivity = useCallback(
    async (activityId: string) => {
      setBusyActivityId(activityId)
      setActionError(null)
      try {
        await updateActivityStatus(activityId, 'cancelled')
        await reload()
      } catch (err) {
        setActionError(
          err instanceof Error
            ? err.message
            : 'Não foi possível cancelar a atividade.',
        )
      } finally {
        setBusyActivityId(null)
      }
    },
    [reload],
  )

  const viewModel = useMemo(() => {
    if (!snapshot) return null
    return buildDashboardViewModel(snapshot, todayIso, getCurrentLocalTimeHHMM())
  }, [snapshot, todayIso])

  return {
    todayIso,
    snapshot,
    viewModel,
    isLoading,
    error,
    actionError,
    busyActivityId,
    clearActionError: () => setActionError(null),
    reload,
    completeActivity,
    cancelActivity,
  }
}
