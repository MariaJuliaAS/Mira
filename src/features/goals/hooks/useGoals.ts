import { useCallback, useEffect, useState } from 'react'
import { listGoals } from '../api'
import type { Goal } from '../types'

export function useGoals() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    listGoals()
      .then((data) => {
        if (!active) return
        setGoals(data)
        setError(null)
        setIsLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : 'Não foi possível carregar seus objetivos.',
        )
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const refetch = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await listGoals()
      setGoals(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível carregar seus objetivos.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  return {
    goals,
    setGoals,
    isLoading,
    error,
    refetch,
  }
}
