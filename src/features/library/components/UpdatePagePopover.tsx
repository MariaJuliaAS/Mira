import { useEffect, useRef, useState, type FormEvent } from 'react'
import { BookmarkCheck } from 'lucide-react'
import { updateBookPage } from '../api'
import type { Book } from '../types'

interface UpdatePagePopoverProps {
  book: Book
  onUpdated: (updated: Book) => void
  triggerLabel?: string
  triggerClassName?: string
}

export function UpdatePagePopover({
  book,
  onUpdated,
  triggerLabel = 'Atualizar página',
  triggerClassName,
}: UpdatePagePopoverProps) {
  const [open, setOpen] = useState(false)
  const [pageInput, setPageInput] = useState(String(book.current_page))
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSaving) {
        setOpen(false)
      }
    }

    const handleMouseDown = (event: MouseEvent) => {
      if (
        !isSaving &&
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleMouseDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleMouseDown)
    }
  }, [open, isSaving])

  const handleOpen = () => {
    setPageInput(String(book.current_page))
    setError(null)
    setOpen((prev) => !prev)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const parsed = Number(pageInput)
    if (!Number.isInteger(parsed) || parsed < 0) {
      setError('Informe um número inteiro maior ou igual a zero.')
      return
    }
    if (book.total_pages != null && parsed > book.total_pages) {
      setError(`A página não pode ultrapassar ${book.total_pages}.`)
      return
    }

    setIsSaving(true)
    setError(null)
    try {
      const updated = await updateBookPage(book, parsed)
      onUpdated(updated)
      setOpen(false)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar a página.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={handleOpen}
        className={
          triggerClassName ??
          'inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-border-strong hover:bg-sand-100'
        }
      >
        <BookmarkCheck className="size-3.5 text-ink-muted" />
        {triggerLabel}
      </button>

      {open && (
        <form
          onSubmit={handleSubmit}
          className="absolute right-0 top-full z-30 mt-2 w-64 rounded-[18px] border border-border bg-white p-4 shadow-[0_10px_30px_#24211A1F]"
        >
          <label className="mb-1.5 block text-xs font-semibold text-ink">
            Página atual
            {book.total_pages != null ? ` (de ${book.total_pages})` : ''}
          </label>
          <input
            type="number"
            min={0}
            max={book.total_pages ?? undefined}
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            autoFocus
            className="w-full rounded-[10px] border border-border bg-white px-3 py-2 text-sm text-ink outline-none focus:border-border-strong"
          />
          {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full px-3 py-1.5 text-xs font-semibold text-ink-muted hover:bg-sand-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-full bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground transition hover:bg-butter-600 disabled:opacity-60"
            >
              {isSaving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
