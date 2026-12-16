import { useCallback, useEffect, useState } from 'react'
import { listCourses } from '../api'
import type { Course } from '../types'

export function useCourses() {
  const [courses, setCourses] = useState<Course[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    listCourses()
      .then((data) => {
        if (!active) return
        setCourses(data)
        setError(null)
        setIsLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : 'Não foi possível carregar seus cursos.',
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
      const data = await listCourses()
      setCourses(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível carregar seus cursos.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  return {
    courses,
    setCourses,
    isLoading,
    error,
    refetch,
  }
}
