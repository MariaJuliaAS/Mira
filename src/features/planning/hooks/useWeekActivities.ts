import { useCallback, useEffect, useState } from 'react'
import { listActivitiesByRange } from '../api'
import type { Activity } from '../types'

export function useWeekActivities(startDate: string, endDate: string) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    listActivitiesByRange(startDate, endDate)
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
            : 'Não foi possível carregar seu planejamento.',
        )
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [startDate, endDate])

  const refetch = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await listActivitiesByRange(startDate, endDate)
      setActivities(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar seu planejamento.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [startDate, endDate])

  return {
    activities,
    setActivities,
    isLoading,
    error,
    refetch,
  }
}
