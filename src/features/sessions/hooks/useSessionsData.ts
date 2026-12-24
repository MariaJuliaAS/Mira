import { useCallback, useEffect, useState } from 'react'
import {
  getActiveStudySession,
  getCurrentStudyGoals,
  listCompletedStudySessions,
  listSessionReferenceEntities,
} from '../api'
import type {
  CurrentStudyGoals,
  SessionEntityLookup,
  StudySession,
} from '../types'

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

export function useSessionsData() {
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [activeSession, setActiveSession] = useState<StudySession | null>(null)
  const [studyGoals, setStudyGoals] = useState<CurrentStudyGoals | null>(null)
  const [lookup, setLookup] = useState<SessionEntityLookup>(EMPTY_LOOKUP)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const refetch = useCallback(() => {
    setIsLoading(true)
    setError(null)
    setReloadKey((prev) => prev + 1)
  }, [])

  useEffect(() => {
    let active = true

    Promise.all([
      listCompletedStudySessions(),
      getActiveStudySession(),
      getCurrentStudyGoals(),
      listSessionReferenceEntities(),
    ])
      .then(([completedList, activeSess, goals, refs]) => {
        if (!active) return
        setSessions(completedList)
        setActiveSession(activeSess)
        setStudyGoals(goals)
        setLookup(refs)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar suas sessões de estudo.',
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  return {
    sessions,
    activeSession,
    studyGoals,
    lookup,
    isLoading,
    error,
    refetch,
  }
}
