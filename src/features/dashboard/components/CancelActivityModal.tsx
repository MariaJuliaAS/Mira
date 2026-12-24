import { AlertTriangle, X } from 'lucide-react'
import { Modal } from '@/components/ui/modal'
import type { Activity } from '@/features/planning/types'

interface CancelActivityModalProps {
  open: boolean
  activity: Activity | null
  isSubmitting: boolean
  onClose: () => void
  onConfirm: (activity: Activity) => void
}

export function CancelActivityModal({
  open,
  activity,
  isSubmitting,
  onClose,
  onConfirm,
}: CancelActivityModalProps) {
  if (!activity) return null

  return (
    <Modal open={open} onClose={onClose}>
      <div className="relative flex flex-col items-center px-6 pt-8 pb-7 text-center sm:px-8">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Fechar"
          className="absolute top-5 right-5 flex size-9 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-sand-100 hover:text-foreground disabled:opacity-50"
        >
          <X className="size-5" />
        </button>

        <div className="flex size-[56px] items-center justify-center rounded-full bg-danger-bg text-danger">
          <AlertTriangle className="size-6 stroke-[2.2]" />
        </div>

        <h2 className="mt-4 font-heading text-2xl leading-7 font-extrabold tracking-[-0.03em] text-foreground">
          Cancelar esta pendência?
        </h2>

        <p className="mt-2.5 text-sm leading-6 text-ink-muted">
          A atividade <span className="font-semibold text-foreground">{activity.title}</span>{' '}
          será marcada como cancelada e sairá do seu planejamento.
        </p>

        <div className="mt-6 flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={() => onConfirm(activity)}
            disabled={isSubmitting}
            className="h-11 w-full cursor-pointer rounded-full border border-danger/30 bg-danger-bg px-6 text-sm font-bold text-danger transition-colors hover:bg-danger/15 disabled:opacity-50"
          >
            {isSubmitting ? 'Cancelando...' : 'Sim, cancelar atividade'}
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-11 w-full cursor-pointer rounded-full bg-primary px-6 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
          >
            Manter atividade
          </button>
        </div>
      </div>
    </Modal>
  )
}
