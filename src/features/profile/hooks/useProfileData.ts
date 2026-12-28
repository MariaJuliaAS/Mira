import { useCallback, useEffect, useState } from 'react'
import { fetchCurrentStudyGoals, fetchProfileSummaryStats } from '../api'
import type { CurrentStudyGoals, ProfileSummaryStats } from '../types'

const EMPTY_SUMMARY: ProfileSummaryStats = {
  totalMinutes: 0,
  totalSessions: 0,
  longestStreakDays: 0,
}

export function useProfileData() {
  const [summary, setSummary] = useState<ProfileSummaryStats>(EMPTY_SUMMARY)
  const [isSummaryLoading, setIsSummaryLoading] = useState(true)
  const [summaryError, setSummaryError] = useState<string | null>(null)

  const [studyGoals, setStudyGoals] = useState<CurrentStudyGoals | null>(null)
  const [isGoalsLoading, setIsGoalsLoading] = useState(true)
  const [goalsError, setGoalsError] = useState<string | null>(null)

  const reloadSummary = useCallback(async () => {
    setIsSummaryLoading(true)
    setSummaryError(null)
    try {
      const next = await fetchProfileSummaryStats()
      setSummary(next)
    } catch (err) {
      setSummaryError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os indicadores do seu perfil.',
      )
    } finally {
      setIsSummaryLoading(false)
    }
  }, [])

  const reloadGoals = useCallback(async () => {
    setIsGoalsLoading(true)
    setGoalsError(null)
    try {
      const next = await fetchCurrentStudyGoals()
      setStudyGoals(next)
    } catch (err) {
      setGoalsError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar suas metas de estudo.',
      )
    } finally {
      setIsGoalsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    Promise.allSettled([fetchProfileSummaryStats(), fetchCurrentStudyGoals()]).then(
      ([summaryResult, goalsResult]) => {
        if (!active) return

        if (summaryResult.status === 'fulfilled') {
          setSummary(summaryResult.value)
          setSummaryError(null)
        } else {
          setSummaryError(
            summaryResult.reason instanceof Error
              ? summaryResult.reason.message
              : 'Não foi possível carregar os indicadores do seu perfil.',
          )
        }
        setIsSummaryLoading(false)

        if (goalsResult.status === 'fulfilled') {
          setStudyGoals(goalsResult.value)
          setGoalsError(null)
        } else {
          setGoalsError(
            goalsResult.reason instanceof Error
              ? goalsResult.reason.message
              : 'Não foi possível carregar suas metas de estudo.',
          )
        }
        setIsGoalsLoading(false)
      },
    )

    return () => {
      active = false
    }
  }, [])

  return {
    summary,
    isSummaryLoading,
    summaryError,
    studyGoals,
    isGoalsLoading,
    goalsError,
    reloadSummary,
    reloadGoals,
  }
}
