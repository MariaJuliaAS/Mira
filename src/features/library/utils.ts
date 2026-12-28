import { formatMonthShortPt } from '@/lib/date'
import type { Book, BookStatus } from './types'

export const BOOK_STATUS_CONFIG: Record<
  BookStatus,
  { label: string; bg: string; dot: string; text: string }
> = {
  want_to_read: {
    label: 'Quero ler',
    bg: 'bg-sand-100',
    dot: 'bg-ink-disabled',
    text: 'text-ink-muted',
  },
  reading: {
    label: 'Lendo',
    bg: 'bg-butter-100',
    dot: 'bg-butter-700',
    text: 'text-butter-text',
  },
  finished: {
    label: 'Já li',
    bg: 'bg-success-bg',
    dot: 'bg-success',
    text: 'text-success-text',
  },
}

export interface BookCoverTheme {
  id: string
  label: string
  bg: string
  circle: string
  icon: string
}

export const BOOK_COVER_THEMES: BookCoverTheme[] = [
  {
    id: 'sand',
    label: 'Areia',
    bg: '#EFE6D2',
    circle: 'rgba(255, 255, 255, 0.5)',
    icon: '#24211A',
  },
  {
    id: 'butter',
    label: 'Manteiga',
    bg: '#F5E1A0',
    circle: 'rgba(255, 253, 246, 0.42)',
    icon: '#24211A',
  },
  {
    id: 'sage',
    label: 'Sálvia',
    bg: '#E6EFE0',
    circle: 'rgba(255, 255, 255, 0.45)',
    icon: '#24211A',
  },
  {
    id: 'blush',
    label: 'Areia rosada',
    bg: '#F6E4DB',
    circle: 'rgba(255, 255, 255, 0.45)',
    icon: '#24211A',
  },
  {
    id: 'slate',
    label: 'Cinza azulado',
    bg: '#E6ECF2',
    circle: 'rgba(255, 255, 255, 0.45)',
    icon: '#24211A',
  },
  {
    id: 'ink',
    label: 'Escuro',
    bg: '#24211A',
    circle: 'rgba(255, 253, 246, 0.12)',
    icon: '#FBF9F3',
  },
]

export function getBookCoverTheme(bgColor: string): BookCoverTheme {
  return (
    BOOK_COVER_THEMES.find((t) => t.bg.toLowerCase() === bgColor.toLowerCase()) ??
    BOOK_COVER_THEMES[0]
  )
}

export function getBookProgressPercent(book: Pick<Book, 'current_page' | 'total_pages'>): number | null {
  if (!book.total_pages || book.total_pages <= 0) return null
  return Math.min(100, Math.max(0, Math.round((book.current_page / book.total_pages) * 100)))
}

export function sortBooksByShelf(books: Book[]): {
  reading: Book[]
  want_to_read: Book[]
  finished: Book[]
} {
  const reading = books
    .filter((b) => b.status === 'reading')
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))

  const want_to_read = books
    .filter((b) => b.status === 'want_to_read')
    .sort((a, b) => b.created_at.localeCompare(a.created_at))

  const finished = books
    .filter((b) => b.status === 'finished')
    .sort((a, b) => {
      const aDate = a.finished_at ?? a.updated_at
      const bDate = b.finished_at ?? b.updated_at
      return bDate.localeCompare(aDate)
    })

  return { reading, want_to_read, finished }
}

export function formatShortDatePt(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return `${d} ${formatMonthShortPt(m - 1)} ${y}`
}

export function getTodayIsoDate(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function computeBookTransition(
  book: Pick<Book, 'status' | 'current_page' | 'total_pages' | 'started_at' | 'finished_at'>,
  next: { status?: BookStatus; current_page?: number },
  todayIso = getTodayIsoDate(),
): {
  status: BookStatus
  current_page: number
  started_at: string | null
  finished_at: string | null
} {
  let status = next.status ?? book.status
  let current_page = next.current_page ?? book.current_page
  let started_at = book.started_at
  let finished_at = book.finished_at

  if (book.total_pages != null) {
    current_page = Math.min(book.total_pages, Math.max(0, current_page))
  } else {
    current_page = Math.max(0, current_page)
  }

  // Mudança manual para Quero ler limpa datas e zera página (R6d)
  if (next.status === 'want_to_read' && next.current_page === undefined) {
    return {
      status: 'want_to_read',
      current_page: 0,
      started_at: null,
      finished_at: null,
    }
  }

  // Mudança manual de Já li para Lendo limpa conclusão (R6c)
  if (book.status === 'finished' && next.status === 'reading') {
    return {
      status: 'reading',
      current_page,
      started_at: started_at ?? todayIso,
      finished_at: null,
    }
  }

  // Atingiu o total de páginas ou moveu para Já li (R6b)
  if (
    status === 'finished' ||
    (book.total_pages != null && current_page >= book.total_pages)
  ) {
    status = 'finished'
    if (book.total_pages != null) {
      current_page = book.total_pages
    }
    started_at = started_at ?? todayIso
    finished_at = finished_at ?? todayIso
    return { status, current_page, started_at, finished_at }
  }

  // Informou página > 0 estando em Quero ler ou moveu para Lendo (R6a)
  if (status === 'reading' || (status === 'want_to_read' && current_page > 0)) {
    status = 'reading'
    started_at = started_at ?? todayIso
    finished_at = null
    return { status, current_page, started_at, finished_at }
  }

  return { status, current_page, started_at, finished_at }
}
