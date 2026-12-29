import { assertRateLimit } from '@/lib/rateLimit'
import { supabase } from '@/lib/supabase'
import type {
  Book,
  BookRow,
  BookStatus,
  CreateBookInput,
  UpdateBookInput,
} from './types'
import { computeBookTransition, getTodayIsoDate } from './utils'

const BOOK_COLUMNS =
  'id, user_id, goal_id, course_id, title, author, status, total_pages, current_page, cover_path, cover_color, description, rating, notes, started_at, finished_at, deleted_at, created_at, updated_at'

const COVER_BUCKET = 'book-covers'
const SIGNED_URL_TTL_SECONDS = 3600
const MAX_COVER_BYTES = 2 * 1024 * 1024
const ALLOWED_COVER_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

function normalizeBook(row: BookRow): Book {
  const status = (
    ['want_to_read', 'reading', 'finished'].includes(row.status)
      ? row.status
      : 'want_to_read'
  ) as BookStatus

  return {
    ...row,
    status,
    signedCoverUrl: null,
  }
}

function getBookErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = String((error as { message?: string }).message ?? '')
    if (msg === 'Failed to fetch') {
      return 'Não foi possível conectar ao servidor. Verifique sua conexão com a internet.'
    }
    if (msg.includes('books_finished_ge_started')) {
      return 'A data de conclusão não pode ser anterior à data de início.'
    }
  }
  return fallback
}

function validateCoverFile(file: File): void {
  if (!ALLOWED_COVER_TYPES.has(file.type)) {
    throw new Error('Formato de capa inválido. Envie uma imagem JPG, PNG ou WebP.')
  }
  if (file.size > MAX_COVER_BYTES) {
    throw new Error('A imagem de capa deve ter no máximo 2 MB.')
  }
}

async function uploadBookCover(
  userId: string,
  bookId: string,
  file: File,
): Promise<string> {
  validateCoverFile(file)
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${userId}/${bookId}/cover-${Date.now()}.${ext}`

  const { error } = await supabase.storage
    .from(COVER_BUCKET)
    .upload(path, file, { upsert: true, contentType: file.type })

  if (error) {
    throw new Error('Não foi possível enviar a imagem de capa.')
  }

  return path
}

async function removeBookCoverFile(coverPath: string | null): Promise<void> {
  if (!coverPath) return
  await supabase.storage.from(COVER_BUCKET).remove([coverPath])
}

async function getSignedCoverUrl(coverPath: string | null): Promise<string | null> {
  if (!coverPath) return null
  const { data, error } = await supabase.storage
    .from(COVER_BUCKET)
    .createSignedUrl(coverPath, SIGNED_URL_TTL_SECONDS)

  if (error || !data?.signedUrl) return null
  return data.signedUrl
}

async function attachSignedCovers(books: Book[]): Promise<Book[]> {
  const paths = books
    .map((b) => b.cover_path)
    .filter((p): p is string => Boolean(p))

  if (paths.length === 0) return books

  const { data, error } = await supabase.storage
    .from(COVER_BUCKET)
    .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS)

  if (error || !data) return books

  const urlMap = new Map<string, string>()
  for (const item of data) {
    if (item.path && item.signedUrl) {
      urlMap.set(item.path, item.signedUrl)
    }
  }

  return books.map((book) => ({
    ...book,
    signedCoverUrl: book.cover_path ? (urlMap.get(book.cover_path) ?? null) : null,
  }))
}

export async function listBooks(): Promise<Book[]> {
  const { data, error } = await supabase
    .from('books')
    .select(BOOK_COLUMNS)
    .is('deleted_at', null)
    .order('updated_at', { ascending: false })

  if (error) {
    throw new Error(getBookErrorMessage(error, 'Não foi possível carregar sua biblioteca.'))
  }

  return attachSignedCovers((data ?? []).map(normalizeBook))
}

export async function listBooksByGoal(goalId: string): Promise<Book[]> {
  const { data, error } = await supabase
    .from('books')
    .select(BOOK_COLUMNS)
    .eq('goal_id', goalId)
    .is('deleted_at', null)
    .order('updated_at', { ascending: false })

  if (error) {
    throw new Error(
      getBookErrorMessage(error, 'Não foi possível carregar os livros deste objetivo.'),
    )
  }

  return attachSignedCovers((data ?? []).map(normalizeBook))
}

export async function listBooksByCourse(courseId: string): Promise<Book[]> {
  const { data, error } = await supabase
    .from('books')
    .select(BOOK_COLUMNS)
    .eq('course_id', courseId)
    .is('deleted_at', null)
    .order('updated_at', { ascending: false })

  if (error) {
    throw new Error(
      getBookErrorMessage(error, 'Não foi possível carregar os livros deste curso.'),
    )
  }

  return attachSignedCovers((data ?? []).map(normalizeBook))
}

export async function getBookById(bookId: string): Promise<Book | null> {
  const { data, error } = await supabase
    .from('books')
    .select(BOOK_COLUMNS)
    .eq('id', bookId)
    .is('deleted_at', null)
    .maybeSingle()

  if (error) {
    throw new Error(
      getBookErrorMessage(error, 'Não foi possível carregar os detalhes do livro.'),
    )
  }

  if (!data) return null
  const normalized = normalizeBook(data)
  normalized.signedCoverUrl = await getSignedCoverUrl(normalized.cover_path)
  return normalized
}

export async function createBook(input: CreateBookInput): Promise<Book> {
  assertRateLimit('library:create-book', { maxRequests: 15, windowMs: 60_000 })
  if (input.coverFile) {
    assertRateLimit('storage:upload-book-cover', { maxRequests: 5, windowMs: 60_000 })
  }
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Sessão expirada. Faça login novamente.')
  }

  if (input.coverFile) {
    validateCoverFile(input.coverFile)
  }

  const todayIso = getTodayIsoDate()
  const totalPages = input.total_pages ?? null
  const initialPage = input.status === 'finished' && totalPages ? totalPages : 0
  const startedAt =
    input.status === 'want_to_read' ? null : (input.started_at || todayIso)
  const finishedAt =
    input.status === 'finished' ? (input.finished_at || todayIso) : null

  const { data, error } = await supabase
    .from('books')
    .insert({
      user_id: user.id,
      title: input.title.trim(),
      author: input.author?.trim() || null,
      status: input.status,
      total_pages: totalPages,
      current_page: initialPage,
      cover_color: input.cover_color,
      description: input.description?.trim() || null,
      goal_id: input.goal_id || null,
      course_id: input.course_id || null,
      started_at: startedAt,
      finished_at: finishedAt,
    })
    .select(BOOK_COLUMNS)
    .single()

  if (error) {
    throw new Error(getBookErrorMessage(error, 'Não foi possível salvar o livro.'))
  }

  let book = normalizeBook(data)

  if (input.coverFile) {
    const coverPath = await uploadBookCover(user.id, book.id, input.coverFile)
    const { data: updated, error: coverError } = await supabase
      .from('books')
      .update({ cover_path: coverPath })
      .eq('id', book.id)
      .select(BOOK_COLUMNS)
      .single()

    if (!coverError && updated) {
      book = normalizeBook(updated)
      book.signedCoverUrl = await getSignedCoverUrl(coverPath)
    }
  }

  return book
}

export async function updateBook(
  bookId: string,
  currentBook: Book,
  input: UpdateBookInput,
): Promise<Book> {
  if (input.coverFile) {
    assertRateLimit('storage:upload-book-cover', { maxRequests: 5, windowMs: 60_000 })
  }
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Sessão expirada. Faça login novamente.')
  }

  if (input.coverFile) {
    validateCoverFile(input.coverFile)
  }

  const totalPages = input.total_pages ?? null
  let currentPage = currentBook.current_page
  if (totalPages != null && currentPage > totalPages) {
    currentPage = totalPages
  }

  const transition = computeBookTransition(
    {
      status: currentBook.status,
      current_page: currentPage,
      total_pages: totalPages,
      started_at: input.started_at !== undefined ? (input.started_at || null) : currentBook.started_at,
      finished_at: input.finished_at !== undefined ? (input.finished_at || null) : currentBook.finished_at,
    },
    { status: input.status, current_page: currentPage },
  )

  let nextCoverPath = currentBook.cover_path
  if (input.removeCover && currentBook.cover_path) {
    await removeBookCoverFile(currentBook.cover_path)
    nextCoverPath = null
  }
  if (input.coverFile) {
    if (currentBook.cover_path) {
      await removeBookCoverFile(currentBook.cover_path)
    }
    nextCoverPath = await uploadBookCover(user.id, bookId, input.coverFile)
  }

  const { data, error } = await supabase
    .from('books')
    .update({
      title: input.title.trim(),
      author: input.author?.trim() || null,
      status: transition.status,
      total_pages: totalPages,
      current_page: transition.current_page,
      cover_path: nextCoverPath,
      cover_color: input.cover_color,
      description: input.description?.trim() || null,
      goal_id: input.goal_id || null,
      course_id: input.course_id || null,
      started_at: transition.started_at,
      finished_at: transition.finished_at,
    })
    .eq('id', bookId)
    .select(BOOK_COLUMNS)
    .single()

  if (error) {
    throw new Error(getBookErrorMessage(error, 'Não foi possível atualizar o livro.'))
  }

  const book = normalizeBook(data)
  book.signedCoverUrl = await getSignedCoverUrl(book.cover_path)
  return book
}

export async function updateBookPage(book: Book, nextPage: number): Promise<Book> {
  const transition = computeBookTransition(book, { current_page: nextPage })
  const { data, error } = await supabase
    .from('books')
    .update({
      status: transition.status,
      current_page: transition.current_page,
      started_at: transition.started_at,
      finished_at: transition.finished_at,
    })
    .eq('id', book.id)
    .select(BOOK_COLUMNS)
    .single()

  if (error) {
    throw new Error(getBookErrorMessage(error, 'Não foi possível atualizar a página atual.'))
  }

  const updated = normalizeBook(data)
  updated.signedCoverUrl = book.signedCoverUrl ?? null
  return updated
}

export async function updateBookStatus(book: Book, nextStatus: BookStatus): Promise<Book> {
  const transition = computeBookTransition(book, { status: nextStatus })
  const { data, error } = await supabase
    .from('books')
    .update({
      status: transition.status,
      current_page: transition.current_page,
      started_at: transition.started_at,
      finished_at: transition.finished_at,
    })
    .eq('id', book.id)
    .select(BOOK_COLUMNS)
    .single()

  if (error) {
    throw new Error(getBookErrorMessage(error, 'Não foi possível atualizar a estante.'))
  }

  const updated = normalizeBook(data)
  updated.signedCoverUrl = book.signedCoverUrl ?? null
  return updated
}

export async function updateBookRating(book: Book, rating: number | null): Promise<Book> {
  const { data, error } = await supabase
    .from('books')
    .update({ rating })
    .eq('id', book.id)
    .select(BOOK_COLUMNS)
    .single()

  if (error) {
    throw new Error(getBookErrorMessage(error, 'Não foi possível salvar a avaliação.'))
  }

  const updated = normalizeBook(data)
  updated.signedCoverUrl = book.signedCoverUrl ?? null
  return updated
}

export async function updateBookNotes(book: Book, notes: string | null): Promise<Book> {
  const { data, error } = await supabase
    .from('books')
    .update({ notes: notes?.trim() || null })
    .eq('id', book.id)
    .select(BOOK_COLUMNS)
    .single()

  if (error) {
    throw new Error(getBookErrorMessage(error, 'Não foi possível salvar as anotações.'))
  }

  const updated = normalizeBook(data)
  updated.signedCoverUrl = book.signedCoverUrl ?? null
  return updated
}

export async function softDeleteBook(bookId: string, coverPath?: string | null): Promise<boolean> {
  const { data, error } = await supabase.rpc('soft_delete_book', {
    p_book_id: bookId,
  })

  if (error) {
    throw new Error(getBookErrorMessage(error, 'Não foi possível remover o livro.'))
  }

  if (data && coverPath) {
    await removeBookCoverFile(coverPath)
  }

  return Boolean(data)
}
