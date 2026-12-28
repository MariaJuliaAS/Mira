import { useEffect, useState } from 'react'
import {
  listCompletedSessionsByCourse,
  listCompletedSessionsByGoal,
} from '../api'
import type { StudySession } from '../types'

export function useGoalSessions(goalId: string | undefined) {
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [isLoading, setIsLoading] = useState(Boolean(goalId))

  useEffect(() => {
    if (!goalId) return
    let active = true

    listCompletedSessionsByGoal(goalId)
      .then((rows) => {
        if (!active) return
        setSessions(rows)
      })
      .catch(() => {
        if (!active) return
        setSessions([])
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [goalId])

  return { sessions: goalId ? sessions : [], isLoading: goalId ? isLoading : false }
}

export function useCourseSessions(courseId: string | undefined) {
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [isLoading, setIsLoading] = useState(Boolean(courseId))

  useEffect(() => {
    if (!courseId) return
    let active = true

    listCompletedSessionsByCourse(courseId)
      .then((rows) => {
        if (!active) return
        setSessions(rows)
      })
      .catch(() => {
        if (!active) return
        setSessions([])
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [courseId])

  return {
    sessions: courseId ? sessions : [],
    isLoading: courseId ? isLoading : false,
  }
}
