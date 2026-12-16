import { useEffect, useState } from 'react'
import { listCoursesByGoal } from '../api'
import type { Course } from '../types'

export function useGoalCourses(goalId: string | undefined) {
  const [courses, setCourses] = useState<Course[]>([])
  const [isLoading, setIsLoading] = useState(Boolean(goalId))

  useEffect(() => {
    if (!goalId) return

    let active = true

    listCoursesByGoal(goalId)
      .then((data) => {
        if (!active) return
        setCourses(data)
        setIsLoading(false)
      })
      .catch(() => {
        if (!active) return
        setCourses([])
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [goalId])

  return { courses, isLoading }
}
