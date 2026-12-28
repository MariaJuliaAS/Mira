import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Modal } from '@/components/ui/modal'
import { softDeleteStudySession } from '../api'
import type { StudySession } from '../types'
import {
  formatBreadcrumbDatePt,
  formatDurationZeroPaddedHours,
} from '../utils'

interface DeleteSessionModalProps {
  open: boolean
  session: StudySession
  sessionTitle: string
  dayWillLeaveGoal: boolean
  activeDaysAfterDelete: number
  weeklyDaysGoal: number | null
  onClose: () => void
  onDeleted: () => void
}

export function DeleteSessionModal({
  open,
  session,
  sessionTitle,
  dayWillLeaveGoal,
  activeDaysAfterDelete,
  weeklyDaysGoal,
  onClose,
  onDeleted,
}: DeleteSessionModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const durationText = formatDurationZeroPaddedHours(session.duration_minutes ?? 0)
  const dateLabel = formatBreadcrumbDatePt(session.session_date)

  const recalcParts: string[] = [`– ${durationText} nas horas da semana`]
  if (session.questions_total && session.questions_total > 0) {
    recalcParts.push(`– ${session.questions_total} questões`)
  }
  if (dayWillLeaveGoal) {
    const goalSuffix =
      weeklyDaysGoal && weeklyDaysGoal > 0
        ? ` (${activeDaysAfterDelete} de ${weeklyDaysGoal} dias)`
        : ''
    recalcParts.push(
      `o dia ${session.session_date.slice(8, 10)} deixa de contar na meta${goalSuffix}`,
    )
  }
  recalcParts.push('consistência e relatórios')

  const handleConfirm = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      await softDeleteStudySession(session.id)
      onClose()
      onDeleted()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível excluir a sessão.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      ariaLabelledBy="delete-session-title"
      className="max-w-[480px] p-8 text-center"
    >
      <div className="mx-auto mb-5 flex size-[60px] items-center justify-center rounded-full bg-danger-bg text-danger">
        <Trash2 className="size-6 stroke-[1.9]" />
      </div>

      <h2
        id="delete-session-title"
        className="font-heading text-[28px] leading-8 font-extrabold tracking-[-0.03em] text-foreground"
      >
        Excluir esta sessão?
      </h2>

      <p className="mt-3 text-[15px] leading-[22px] text-ink-muted">
        “{sessionTitle}”, de {dateLabel}, será removida do histórico.
      </p>

      <div className="mt-5 rounded-[16px] bg-butter-100 px-5 py-4 text-left">
        <p className="text-[11px] leading-4 font-bold tracking-[0.06em] text-butter-text uppercase">
          O QUE SERÁ RECALCULADO
        </p>
        <p className="mt-1.5 text-[13px] leading-5 text-foreground">
          {recalcParts.join(' · ')}.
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
          Manter sessão
        </button>

        <button
          type="button"
          onClick={() => void handleConfirm()}
          disabled={isSubmitting}
          className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-white text-[15px] font-bold text-danger transition-colors hover:bg-danger-bg/40 disabled:opacity-50"
        >
          <Trash2 className="size-4 stroke-[2]" />
          {isSubmitting ? 'Excluindo...' : 'Sim, excluir sessão'}
        </button>
      </div>
    </Modal>
  )
}
