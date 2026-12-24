import type { Tables } from '@/types/database'

export type BookRow = Tables<'books'>

export type BookStatus = 'want_to_read' | 'reading' | 'finished'

export interface Book extends Omit<BookRow, 'status'> {
  status: BookStatus
  signedCoverUrl?: string | null
}

export interface CreateBookInput {
  title: string
  author?: string | null
  status: BookStatus
  total_pages?: number | null
  cover_color: string
  description?: string | null
  goal_id?: string | null
  course_id?: string | null
  started_at?: string | null
  finished_at?: string | null
  coverFile?: File | null
}

export interface UpdateBookInput {
  title: string
  author?: string | null
  status: BookStatus
  total_pages?: number | null
  cover_color: string
  description?: string | null
  goal_id?: string | null
  course_id?: string | null
  started_at?: string | null
  finished_at?: string | null
  coverFile?: File | null
  removeCover?: boolean
}
