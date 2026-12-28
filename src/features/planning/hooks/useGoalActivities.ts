import { useCallback, useEffect, useState } from 'react'
import { listActivitiesByGoal } from '../api'
import type { Activity } from '../types'

export function useGoalActivities(goalId: string | undefined) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [isLoading, setIsLoading] = useState(Boolean(goalId))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!goalId) return

    let active = true

    listActivitiesByGoal(goalId)
      .then((data) => {
        if (!active) return
        setActivities(data)
        setError(null)
        setIsLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar as atividades deste objetivo.',
        )
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [goalId])

  const refetch = useCallback(async () => {
    if (!goalId) return
    setIsLoading(true)
    setError(null)
    try {
      const data = await listActivitiesByGoal(goalId)
      setActivities(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar as atividades deste objetivo.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [goalId])

  return {
    activities,
    setActivities,
    isLoading,
    error,
    refetch,
  }
}
