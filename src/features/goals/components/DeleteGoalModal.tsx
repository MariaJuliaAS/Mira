import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { cn } from 'cn'
import { Modal } from '@/components/ui/modal'
import { countLinkedActivitiesForGoal } from '@/features/planning/api'
import type { LinkedActivitiesCount } from '@/features/planning/types'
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
  const [linkedCounts, setLinkedCounts] = useState<LinkedActivitiesCount>({
    total: 0,
    open: 0,
  })
  const [deleteOpenActivities, setDeleteOpenActivities] = useState(false)

  useEffect(() => {
    if (!open || !goal) return

    let active = true
    countLinkedActivitiesForGoal(goal.id)
      .then((counts) => {
        if (!active) return
        setLinkedCounts(counts)
        setDeleteOpenActivities(false)
      })
      .catch(() => {
        if (!active) return
        setLinkedCounts({ total: 0, open: 0 })
      })

    return () => {
      active = false
    }
  }, [open, goal])

  if (!goal) return null

  const hasLinkedActivities = linkedCounts.total > 0

  const handleConfirm = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      await softDeleteGoal(goal.id, hasLinkedActivities && deleteOpenActivities)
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
      className="max-w-[500px] p-8 text-center"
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

      {hasLinkedActivities && (
        <div className="mt-5 rounded-[18px] border border-line bg-cream p-4 text-left">
          <p className="text-[11px] leading-4 font-bold tracking-[0.06em] text-butter-text uppercase">
            ATIVIDADES VINCULADAS ({linkedCounts.total})
          </p>
          <p className="mt-1 text-[13px] leading-5 text-ink-muted">
            Escolha o que fazer com{' '}
            {linkedCounts.total === 1
              ? 'a atividade vinculada a este objetivo'
              : `as ${linkedCounts.total} atividades vinculadas a este objetivo`}
            :
          </p>

          <div className="mt-3 flex flex-col gap-2">
            <label
              className={cn(
                'flex cursor-pointer items-start gap-2.5 rounded-[12px] border p-3 transition-colors',
                !deleteOpenActivities
                  ? 'border-foreground bg-white'
                  : 'border-border bg-white/60 hover:bg-white',
              )}
            >
              <input
                type="radio"
                name="goal-delete-activities"
                checked={!deleteOpenActivities}
                onChange={() => setDeleteOpenActivities(false)}
                className="mt-1 accent-foreground"
              />
              <span className="text-[13px] leading-5 text-foreground">
                <strong className="font-semibold">
                  Excluir objetivo e manter as atividades
                </strong>
                <span className="block text-xs text-ink-muted">
                  Todas as atividades continuam no seu planejamento, apenas sem vínculo com este
                  objetivo.
                </span>
              </span>
            </label>

            <label
              className={cn(
                'flex cursor-pointer items-start gap-2.5 rounded-[12px] border p-3 transition-colors',
                deleteOpenActivities
                  ? 'border-danger bg-danger-bg/30'
                  : 'border-border bg-white/60 hover:bg-white',
              )}
            >
              <input
                type="radio"
                name="goal-delete-activities"
                checked={deleteOpenActivities}
                onChange={() => setDeleteOpenActivities(true)}
                className="mt-1 accent-danger"
              />
              <span className="text-[13px] leading-5 text-foreground">
                <strong className="font-semibold text-danger">
                  Excluir objetivo e atividades abertas ({linkedCounts.open})
                </strong>
                <span className="block text-xs text-ink-muted">
                  Remove atividades planejadas e em andamento; atividades já concluídas são
                  preservadas sem vínculo.
                </span>
              </span>
            </label>
          </div>
        </div>
      )}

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
