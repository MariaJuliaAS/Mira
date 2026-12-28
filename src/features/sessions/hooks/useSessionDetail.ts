import { useCallback, useEffect, useState } from 'react'
import {
  getCurrentStudyGoals,
  getStudySessionById,
  listCompletedSessionsByDateRange,
  listSessionReferenceEntities,
} from '../api'
import type {
  CurrentStudyGoals,
  SessionEntityLookup,
  StudySession,
} from '../types'
import { getWeekBoundsForDate } from '../utils'

const EMPTY_LOOKUP: SessionEntityLookup = {
  goalsById: new Map(),
  coursesById: new Map(),
  activitiesById: new Map(),
  goalsList: [],
  coursesList: [],
  activitiesList: [],
  booksById: new Map(),
  booksList: [],
}

export function useSessionDetail(sessionId: string | undefined) {
  const [session, setSession] = useState<StudySession | null>(null)
  const [weekSessions, setWeekSessions] = useState<StudySession[]>([])
  const [studyGoals, setStudyGoals] = useState<CurrentStudyGoals | null>(null)
  const [lookup, setLookup] = useState<SessionEntityLookup>(EMPTY_LOOKUP)
  const [isLoading, setIsLoading] = useState(Boolean(sessionId))
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const refetch = useCallback(() => {
    if (!sessionId) return
    setIsLoading(true)
    setError(null)
    setReloadKey((prev) => prev + 1)
  }, [sessionId])

  useEffect(() => {
    if (!sessionId) return

    let active = true

    Promise.all([
      getStudySessionById(sessionId),
      getCurrentStudyGoals(),
      listSessionReferenceEntities(),
    ])
      .then(async ([found, goals, refs]) => {
        if (!active) return
        setSession(found)
        setStudyGoals(goals)
        setLookup(refs)

        if (found) {
          const { weekStart, weekEnd } = getWeekBoundsForDate(found.session_date)
          const inWeek = await listCompletedSessionsByDateRange(weekStart, weekEnd)
          if (!active) return
          setWeekSessions(inWeek)
        } else {
          setWeekSessions([])
        }
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar os detalhes desta sessão.',
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [sessionId, reloadKey])

  return {
    session,
    weekSessions,
    studyGoals,
    lookup,
    isLoading,
    error,
    refetch,
  }
}
