import { useState } from 'react'
import { X } from 'lucide-react'
import { cn } from 'cn'
import { Modal } from '@/components/ui/modal'
import { rescheduleActivity, updateActivityStatus } from '../api'
import type { Activity } from '../types'
import {
  addDays,
  formatDayMonthPt,
  formatTimeShort,
  getNextWeekdayIso,
} from '../utils'

interface RescheduleActivityModalProps {
  open: boolean
  activity: Activity | null
  todayIso: string
  onClose: () => void
  onUpdated: (updated: Activity) => void
}

export function RescheduleActivityModal({
  open,
  activity,
  todayIso,
  onClose,
  onUpdated,
}: RescheduleActivityModalProps) {
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [prevActivityId, setPrevActivityId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const tomorrowIso = addDays(todayIso, 1)
  const nextSaturdayIso = getNextWeekdayIso(todayIso, 6)
  const nextMondayIso = getNextWeekdayIso(todayIso, 1)

  // Sincroniza defaults quando muda a atividade aberta sem setState em effect
  if (open && activity && activity.id !== prevActivityId) {
    setPrevActivityId(activity.id)
    setSelectedDate(tomorrowIso)
    setSelectedTime(formatTimeShort(activity.start_time) ?? '')
    setError(null)
  } else if (!open && prevActivityId !== null) {
    setPrevActivityId(null)
  }

  if (!activity) return null

  const quickOptions = [
    { label: 'Amanhã', iso: tomorrowIso },
    { label: 'Sábado', iso: nextSaturdayIso },
    { label: 'Próx. segunda', iso: nextMondayIso },
  ]

  const handleConfirm = async () => {
    if (!selectedDate) {
      setError('Informe a nova data para reagendar a atividade.')
      return
    }

    setIsSubmitting(true)
    setError(null)
    try {
      const clearTime = Boolean(activity.start_time) && !selectedTime.trim()
      const updated = await rescheduleActivity(
        activity.id,
        selectedDate,
        selectedTime.trim() || null,
        clearTime,
      )
      onClose()
      onUpdated(updated)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível reagendar a atividade.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancelActivity = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      const updated = await updateActivityStatus(activity.id, 'cancelled')
      onClose()
      onUpdated(updated)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível cancelar a atividade.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      ariaLabelledBy="reschedule-activity-title"
      className="max-w-[500px] p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] leading-4 font-bold tracking-[0.08em] text-butter-text uppercase">
            REAGENDAR ATIVIDADE
          </p>
          <h2
            id="reschedule-activity-title"
            className="mt-1.5 font-heading text-[28px] leading-8 font-extrabold tracking-[-0.03em] text-foreground"
          >
            Quando fica melhor retomar?
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar modal"
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-cream text-ink-muted transition-colors hover:bg-sand-100 hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>

      <p className="mt-2 text-[15px] leading-[22px] text-ink-muted">
        “{activity.title}” (prevista para {formatDayMonthPt(activity.scheduled_date)}).
      </p>

      <div className="mt-6 grid grid-cols-3 gap-2.5">
        {quickOptions.map((option) => {
          const isSelected = selectedDate === option.iso
          return (
            <button
              key={option.label}
              type="button"
              onClick={() => setSelectedDate(option.iso)}
              className={cn(
                'h-11 cursor-pointer rounded-[12px] text-sm transition-colors',
                isSelected
                  ? 'bg-primary font-bold text-foreground'
                  : 'border border-border bg-white font-medium text-foreground hover:bg-sand-100/70',
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="reschedule-date"
            className="text-[13px] font-semibold text-foreground"
          >
            Nova data
          </label>
          <input
            id="reschedule-date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="h-12 w-full rounded-[12px] border border-border bg-white px-3.5 text-[15px] text-foreground outline-none focus:border-foreground focus:ring-[3px] focus:ring-foreground/18"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="reschedule-time"
            className="text-[13px] font-semibold text-foreground"
          >
            Horário
          </label>
          <input
            id="reschedule-time"
            type="time"
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="h-12 w-full rounded-[12px] border border-border bg-white px-3.5 text-[15px] text-foreground outline-none focus:border-foreground focus:ring-[3px] focus:ring-foreground/18"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-[12px] bg-danger-bg px-4 py-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      <div className="mt-7 flex flex-col gap-3">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => void handleConfirm()}
          className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full bg-primary text-[15px] font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
        >
          {isSubmitting ? 'Salvando...' : 'Confirmar novo horário'}
        </button>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => void handleCancelActivity()}
          className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full border border-border bg-white text-[15px] font-bold text-danger transition-colors hover:bg-danger-bg/40 disabled:opacity-50"
        >
          Não vou mais fazer · Cancelar atividade
        </button>
      </div>
    </Modal>
  )
}
