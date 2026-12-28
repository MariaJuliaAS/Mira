import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Bookmark,
  Calendar,
  Check,
  Clock,
  Flag,
  Pencil,
  RotateCcw,
  Target,
  Trash2,
  X,
} from 'lucide-react'
import { cn } from 'cn'
import type { Activity } from '../types'
import {
  ACTIVITY_COLOR_GROUP_BY_TYPE,
  ACTIVITY_COLOR_GROUP_MAP,
  ACTIVITY_PRIORITY_MAP,
  ACTIVITY_TYPE_LABELS,
  formatPopoverSchedule,
  getDisplayActivityStatus,
} from '../utils'
import { ActivityStatusBadge } from './ActivityStatusBadge'

interface ActivityDetailModalProps {
  open: boolean
  activity: Activity | null
  anchorRect: DOMRect | null
  todayIso: string
  goalTitle?: string | null
  courseTitle?: string | null
  isBusy?: boolean
  onClose: () => void
  onComplete: (activity: Activity) => void
  onReopen: (activity: Activity) => void
  onReschedule: (activity: Activity) => void
  onEdit: (activity: Activity) => void
  onCancel: (activity: Activity) => void
  onDelete: (activity: Activity) => void
}

const POPOVER_WIDTH = 340
const VIEWPORT_PADDING = 16
const ANCHOR_GAP = 12

export function ActivityDetailModal({
  open,
  activity,
  anchorRect,
  todayIso,
  goalTitle,
  courseTitle,
  isBusy = false,
  onClose,
  onComplete,
  onReopen,
  onReschedule,
  onEdit,
  onCancel,
  onDelete,
}: ActivityDetailModalProps) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const dialogRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setConfirmDelete(false)
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 640

  useLayoutEffect(() => {
    if (!open || !isDesktop || !anchorRect || !dialogRef.current) return
    const el = dialogRef.current
    const vh = window.innerHeight
    const rect = el.getBoundingClientRect()
    let nextTop = anchorRect.top - 12
    if (nextTop + rect.height > vh - VIEWPORT_PADDING) {
      nextTop = vh - rect.height - VIEWPORT_PADDING
    }
    nextTop = Math.max(VIEWPORT_PADDING, nextTop)
    el.style.top = `${nextTop}px`
  }, [open, isDesktop, anchorRect, activity?.id, confirmDelete])

  if (!open || !activity) return null

  const colorGroup =
    ACTIVITY_COLOR_GROUP_MAP[ACTIVITY_COLOR_GROUP_BY_TYPE[activity.activity_type]]
  const priorityInfo = ACTIVITY_PRIORITY_MAP[activity.priority]
  const displayStatus = getDisplayActivityStatus(activity, todayIso)
  const isClosed = activity.status === 'completed' || activity.status === 'cancelled'
  const scheduleLabel = formatPopoverSchedule(
    activity.scheduled_date,
    activity.start_time,
    activity.estimated_minutes,
  )

  const handleClose = () => {
    setConfirmDelete(false)
    onClose()
  }

  // Posicionamento flutuante ao lado da atividade clicada (desktop >= 640px)
  let floatingStyle: React.CSSProperties | undefined

  if (isDesktop && anchorRect) {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const estimatedHeight = 480

    // Tenta posicionar à direita; se não couber, posiciona à esquerda
    let left = anchorRect.right + ANCHOR_GAP
    if (left + POPOVER_WIDTH > vw - VIEWPORT_PADDING) {
      left = anchorRect.left - POPOVER_WIDTH - ANCHOR_GAP
    }
    left = Math.max(
      VIEWPORT_PADDING,
      Math.min(left, vw - POPOVER_WIDTH - VIEWPORT_PADDING),
    )

    let top = anchorRect.top - 12
    if (top + estimatedHeight > vh - VIEWPORT_PADDING) {
      top = vh - estimatedHeight - VIEWPORT_PADDING
    }
    top = Math.max(VIEWPORT_PADDING, top)

    floatingStyle = {
      position: 'fixed',
      top: `${top}px`,
      left: `${left}px`,
      width: `${POPOVER_WIDTH}px`,
      maxHeight: `${vh - VIEWPORT_PADDING * 2}px`,
    }
  }

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-50',
        floatingStyle
          ? 'bg-transparent'
          : 'flex items-end justify-center bg-sand-300/65 p-4 backdrop-blur-sm sm:items-center',
      )}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-detail-title"
        style={floatingStyle}
        className={cn(
          'max-h-[calc(100vh-2rem)] overflow-y-auto rounded-[24px] border border-line bg-white p-5 shadow-float',
          !floatingStyle && 'w-full max-w-[400px] shadow-modal',
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={cn(
                'inline-flex h-[24px] items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-foreground',
                colorGroup.chipBgClass,
              )}
            >
              <span className={cn('size-2 rounded-sm', colorGroup.dotClass)} />
              {ACTIVITY_TYPE_LABELS[activity.activity_type]}
            </span>

            <span
              className={cn(
                'inline-flex h-[24px] items-center gap-1 rounded-full border border-line bg-white px-2 text-[11px] font-medium',
                priorityInfo.textClass,
              )}
            >
              <Flag className="size-3 stroke-[2.2]" />
              {priorityInfo.label}
            </span>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar detalhes"
            className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-sand-100 hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <h2
          id="activity-detail-title"
          className="mt-3 font-heading text-[20px] leading-6 font-extrabold tracking-[-0.03em] text-foreground"
        >
          {activity.title}
        </h2>

        <div className="mt-3 flex flex-col gap-2 text-[13px] leading-5 text-ink-muted">
          <div className="flex items-center gap-2">
            <Clock className="size-3.5 shrink-0 stroke-[1.9] text-ink-subtle" />
            <span className="font-medium text-foreground">{scheduleLabel}</span>
          </div>

          {goalTitle && (
            <div className="flex items-center gap-2">
              <Target className="size-3.5 shrink-0 stroke-[1.9] text-ink-subtle" />
              <span className="truncate">{goalTitle}</span>
            </div>
          )}

          {courseTitle && (
            <div className="flex items-center gap-2">
              <Bookmark className="size-3.5 shrink-0 stroke-[1.9] text-ink-subtle" />
              <span className="truncate">{courseTitle}</span>
            </div>
          )}
        </div>

        {(displayStatus === 'completed' ||
          displayStatus === 'rescheduled' ||
          activity.rescheduled_count > 0) && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <ActivityStatusBadge status={displayStatus} />
            {activity.rescheduled_count > 0 && displayStatus !== 'rescheduled' && (
              <span className="inline-flex h-[26px] items-center rounded-full bg-sand-100 px-3 text-xs font-semibold text-ink-muted">
                Reagendada
              </span>
            )}
          </div>
        )}

        {activity.description && (
          <p className="mt-3 max-h-36 overflow-y-auto rounded-[12px] bg-cream px-3.5 py-2.5 text-xs leading-5 break-words whitespace-pre-wrap text-ink-muted">
            {activity.description}
          </p>
        )}

        {confirmDelete ? (
          <div className="mt-4 rounded-[16px] border border-danger/25 bg-danger-bg/50 p-3.5">
            <p className="text-xs font-semibold text-danger">
              Excluir esta atividade permanentemente?
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setConfirmDelete(false)}
                className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center rounded-full border border-border bg-white text-xs font-semibold text-foreground transition-colors hover:bg-sand-100/70 disabled:opacity-50"
              >
                Voltar
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => {
                  setConfirmDelete(false)
                  onDelete(activity)
                }}
                className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-danger text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <Trash2 className="size-3.5" />
                Excluir
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-2">
              {isClosed ? (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onReopen(activity)}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-primary px-3 text-xs font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
                >
                  <RotateCcw className="size-3.5 stroke-[2.1]" />
                  Reabrir
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onComplete(activity)}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-primary px-3 text-xs font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
                >
                  <Check className="size-3.5 stroke-[2.3]" />
                  Concluir
                </button>
              )}

              <button
                type="button"
                disabled={isBusy}
                onClick={() => onReschedule(activity)}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-white px-3 text-xs font-semibold text-foreground transition-colors hover:bg-sand-100/70 disabled:opacity-50"
              >
                <Calendar className="size-3.5 stroke-[1.9]" />
                Reagendar
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onEdit(activity)}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-white px-3 text-xs font-semibold text-foreground transition-colors hover:bg-sand-100/70 disabled:opacity-50"
              >
                <Pencil className="size-3.5 stroke-[1.9]" />
                Editar
              </button>

              {activity.status !== 'cancelled' ? (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onCancel(activity)}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-white px-3 text-xs font-semibold text-danger transition-colors hover:bg-danger-bg/40 disabled:opacity-50"
                >
                  <X className="size-3.5 stroke-[2.1]" />
                  Cancelar
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border bg-white px-3 text-xs font-semibold text-danger transition-colors hover:bg-danger-bg/40 disabled:opacity-50"
                >
                  <Trash2 className="size-3.5 stroke-[1.9]" />
                  Excluir
                </button>
              )}
            </div>

            {activity.status !== 'cancelled' && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setConfirmDelete(true)}
                className="mt-0.5 inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs font-semibold text-ink-muted transition-colors hover:bg-danger-bg/40 hover:text-danger disabled:opacity-50"
              >
                <Trash2 className="size-3.5 stroke-[1.9]" />
                Excluir atividade
              </button>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
