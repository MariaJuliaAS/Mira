import { useCallback, useEffect, useState } from 'react'
import { getCourseById } from '../api'
import type { Course } from '../types'

export function useCourse(courseId: string | undefined) {
  const [course, setCourse] = useState<Course | null>(null)
  const [isLoading, setIsLoading] = useState(Boolean(courseId))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!courseId) return

    let active = true

    getCourseById(courseId)
      .then((data) => {
        if (!active) return
        setCourse(data)
        setError(null)
        setIsLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : 'Não foi possível carregar este curso.',
        )
        setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [courseId])

  const refetch = useCallback(async () => {
    if (!courseId) {
      setCourse(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)
    try {
      const data = await getCourseById(courseId)
      setCourse(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível carregar este curso.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [courseId])

  return {
    course,
    setCourse,
    isLoading,
    error,
    refetch,
  }
}
