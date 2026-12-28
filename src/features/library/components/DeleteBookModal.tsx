import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Modal } from '@/components/ui/modal'
import { softDeleteBook } from '../api'
import type { Book } from '../types'

interface DeleteBookModalProps {
  book: Book | null
  open: boolean
  onClose: () => void
  onDeleted: (bookId: string) => void
}

export function DeleteBookModal({
  book,
  open,
  onClose,
  onDeleted,
}: DeleteBookModalProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!book) return null

  const handleClose = () => {
    if (!isDeleting) onClose()
  }

  const handleConfirm = async () => {
    setIsDeleting(true)
    setError(null)
    try {
      await softDeleteBook(book.id, book.cover_path)
      onDeleted(book.id)
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível remover o livro.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      ariaLabelledBy="delete-book-title"
      className="max-w-[480px] p-8 text-center"
    >
      <div className="mx-auto mb-5 flex size-[60px] items-center justify-center rounded-full bg-danger-bg text-danger">
        <Trash2 className="size-6" />
      </div>

      <h2
        id="delete-book-title"
        className="font-heading text-[28px] leading-8 font-extrabold tracking-[-0.03em] text-foreground"
      >
        Remover este livro?
      </h2>
      <p className="mt-3 text-[15px] leading-[22px] text-ink-muted">
        “{book.title}”, seu progresso de leitura e suas anotações serão
        removidos da biblioteca.
      </p>

      {error && (
        <p className="mt-3 rounded-[12px] bg-danger-bg px-3 py-2 text-xs font-medium text-danger">
          {error}
        </p>
      )}

      <div className="mt-7 flex flex-col gap-3">
        <button
          type="button"
          onClick={handleClose}
          disabled={isDeleting}
          className="h-[52px] w-full cursor-pointer rounded-full bg-primary text-sm font-bold text-foreground transition-colors hover:bg-butter-600 disabled:opacity-60"
        >
          Manter na biblioteca
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isDeleting}
          className="h-[52px] w-full cursor-pointer rounded-full border-[1.5px] border-border bg-white text-sm font-bold text-danger transition-colors hover:bg-danger-bg/50 disabled:opacity-60"
        >
          {isDeleting ? 'Removendo...' : 'Sim, remover livro'}
        </button>
      </div>
    </Modal>
  )
}
