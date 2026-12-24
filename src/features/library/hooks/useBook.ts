import { useCallback, useEffect, useState } from 'react'
import { getBookById } from '../api'
import type { Book } from '../types'

export function useBook(bookId: string | undefined) {
  const [book, setBook] = useState<Book | null>(null)
  const [isLoading, setIsLoading] = useState(Boolean(bookId))
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    if (!bookId) {
      setBook(null)
      setIsLoading(false)
      return
    }
    setIsLoading(true)
    setError(null)
    try {
      const data = await getBookById(bookId)
      setBook(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os detalhes do livro.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [bookId])

  useEffect(() => {
    if (!bookId) return
    let active = true
    getBookById(bookId)
      .then((data) => {
        if (active) {
          setBook(data)
          setError(null)
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Não foi possível carregar os detalhes do livro.',
          )
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [bookId])

  return {
    book,
    setBook,
    isLoading,
    error,
    refetch,
  }
}
