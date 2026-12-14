import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Modal } from '@/components/ui/modal'
import { softDeleteGoal } from '../api'
import type { Goal } from '../types'

interface DeleteGoalModalProps {
  open: boolean
  goal: Goal | null
  onClose: () => void
  onDeleted: () => void
}

export function DeleteGoalModal({
  open,
  goal,
  onClose,
  onDeleted,
}: DeleteGoalModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!goal) return null

  const handleConfirm = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      await softDeleteGoal(goal.id)
      onClose()
      onDeleted()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível excluir o objetivo.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      ariaLabelledBy="delete-goal-title"
      className="max-w-[480px] p-8 text-center"
    >
      <div className="mx-auto mb-5 flex size-[60px] items-center justify-center rounded-full bg-danger-bg text-danger">
        <Trash2 className="size-6 stroke-[1.9]" />
      </div>

      <h2
        id="delete-goal-title"
        className="font-heading text-[28px] leading-8 font-extrabold tracking-[-0.03em] text-foreground"
      >
        Excluir este objetivo?
      </h2>

      <p className="mt-3 text-[15px] leading-[22px] text-ink-muted">
        “{goal.title}” será removido das suas listas e não poderá mais ser acessado por aqui.
        Se preferir guardar para depois, você pode apenas arquivá-lo.
      </p>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-[12px] bg-danger-bg px-4 py-3 text-left text-sm text-danger"
        >
          {error}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full bg-primary text-[15px] font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
        >
          Manter objetivo
        </button>

        <button
          type="button"
          onClick={() => void handleConfirm()}
          disabled={isSubmitting}
          className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-white text-[15px] font-bold text-danger transition-colors hover:bg-danger-bg/40 disabled:opacity-50"
        >
          <Trash2 className="size-4 stroke-[2]" />
          {isSubmitting ? 'Excluindo...' : 'Sim, excluir objetivo'}
        </button>
      </div>
    </Modal>
  )
}
