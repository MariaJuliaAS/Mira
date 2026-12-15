import { useState } from 'react'
import { Archive } from 'lucide-react'
import { Modal } from '@/components/ui/modal'
import { archiveGoal } from '../api'
import type { Goal } from '../types'

interface ArchiveGoalModalProps {
  open: boolean
  goal: Goal | null
  onClose: () => void
  onArchived: (goal: Goal) => void
}

export function ArchiveGoalModal({
  open,
  goal,
  onClose,
  onArchived,
}: ArchiveGoalModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!goal) return null

  const handleConfirm = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      const updated = await archiveGoal(goal.id)
      onArchived(updated)
      onClose()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível arquivar o objetivo.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      ariaLabelledBy="archive-goal-title"
      className="max-w-[480px] p-8 text-center"
    >
      <div className="mx-auto mb-5 flex size-[60px] items-center justify-center rounded-full bg-butter-100 text-butter-text">
        <Archive className="size-6 stroke-[1.9]" />
      </div>

      <h2
        id="archive-goal-title"
        className="font-heading text-[28px] leading-8 font-extrabold tracking-[-0.03em] text-foreground"
      >
        Arquivar este objetivo?
      </h2>

      <p className="mt-3 text-[15px] leading-[22px] text-ink-muted">
        “{goal.title}” sairá da sua lista de objetivos ativos e ficará guardado em Arquivados.
      </p>

      <div className="mt-6 rounded-[18px] bg-butter-100 p-4 text-left">
        <p className="text-[11px] leading-4 font-bold tracking-[0.06em] text-butter-text uppercase">
          O QUE CONTINUA SALVO
        </p>
        <p className="mt-1.5 text-[13px] leading-5 text-foreground">
          Seus cursos, atividades e o histórico de sessões vinculados a este objetivo não são
          perdidos. Você pode reativar quando quiser.
        </p>
      </div>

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
          Manter objetivo ativo
        </button>

        <button
          type="button"
          onClick={() => void handleConfirm()}
          disabled={isSubmitting}
          className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-white text-[15px] font-bold text-danger transition-colors hover:bg-danger-bg/40 disabled:opacity-50"
        >
          <Archive className="size-4 stroke-[2]" />
          {isSubmitting ? 'Arquivando...' : 'Sim, arquivar objetivo'}
        </button>
      </div>
    </Modal>
  )
}
