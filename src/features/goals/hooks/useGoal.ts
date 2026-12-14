import { useCallback, useEffect, useState } from 'react'
import { getGoalById } from '../api'
import type { Goal } from '../types'

export function useGoal(goalId: string | undefined) {
  const [goal, setGoal] = useState<Goal | null>(null)
  const [isLoading, setIsLoading] = useState(Boolean(goalId))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!goalId) return

    let active = true

    getGoalById(goalId)
      .then((data) => {
        if (!active) return
        setGoal(data)
        setError(null)
        setIsLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : 'Não foi possível carregar este objetivo.',
        )
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [goalId])

  const refetch = useCallback(async () => {
    if (!goalId) {
      setGoal(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)
    try {
      const data = await getGoalById(goalId)
      setGoal(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível carregar este objetivo.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [goalId])

  return {
    goal,
    setGoal,
    isLoading,
    error,
    refetch,
  }
}
