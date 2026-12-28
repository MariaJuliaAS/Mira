import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Modal } from '@/components/ui/modal'
import { discardStudySession } from '../api'
import { formatDurationCompact } from '../utils'

interface DiscardSessionModalProps {
  open: boolean
  sessionId: string
  durationMinutes: number
  onClose: () => void
  onDiscarded: () => void
}

export function DiscardSessionModal({
  open,
  sessionId,
  durationMinutes,
  onClose,
  onDiscarded,
}: DiscardSessionModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const durationLabel =
    durationMinutes > 0
      ? `Os ${formatDurationCompact(durationMinutes)} estudados`
      : 'O tempo cronometrado'

  const handleConfirm = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      await discardStudySession(sessionId)
      onClose()
      onDiscarded()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível descartar a sessão.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      ariaLabelledBy="discard-session-title"
      className="max-w-[480px] p-8 text-center"
    >
      <div className="mx-auto mb-5 flex size-[60px] items-center justify-center rounded-full bg-danger-bg text-danger">
        <Trash2 className="size-6 stroke-[1.9]" />
      </div>

      <h2
        id="discard-session-title"
        className="font-heading text-[28px] leading-8 font-extrabold tracking-[-0.03em] text-foreground"
      >
        Descartar esta sessão?
      </h2>

      <p className="mt-3 text-[15px] leading-[22px] text-ink-muted">
        {durationLabel} e tudo o que você preencheu não serão salvos, e o resumo da semana
        não será atualizado. Essa ação não pode ser desfeita.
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
          Continuar editando
        </button>

        <button
          type="button"
          onClick={() => void handleConfirm()}
          disabled={isSubmitting}
          className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-white text-[15px] font-bold text-danger transition-colors hover:bg-danger-bg/40 disabled:opacity-50"
        >
          <Trash2 className="size-4 stroke-[2]" />
          {isSubmitting ? 'Descartando...' : 'Sim, descartar sessão'}
        </button>
      </div>
    </Modal>
  )
}
