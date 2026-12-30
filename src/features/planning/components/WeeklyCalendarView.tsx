import { Calendar, Check, Flag } from 'lucide-react'
import { cn } from 'cn'
import type { Activity } from '../types'
import {
  ACTIVITY_COLOR_GROUP_BY_TYPE,
  ACTIVITY_COLOR_GROUP_MAP,
  ACTIVITY_PRIORITY_MAP,
  formatDurationPt,
  formatMinutesToTime,
  formatTimeShort,
  getDisplayActivityStatus,
  parseTimeToMinutes,
} from '../utils'

interface WeekDayInfo {
  iso: string
  dayNumber: number
  shortWeekday: string
}

interface WeeklyCalendarViewProps {
  weekDays: WeekDayInfo[]
  activities: Activity[]
  todayIso: string
  currentMinutes: number
  goalTitleById: Map<string, string>
  courseTitleById: Map<string, string>
  selectedActivityId: string | null
  onSelectActivity: (activity: Activity, anchorRect: DOMRect) => void
}

function getActivityContextLabel(
  act: Activity,
  courseTitleById: Map<string, string>,
  goalTitleById: Map<string, string>,
): string | null {
  return (
    (act.course_id ? courseTitleById.get(act.course_id) : undefined) ??
    (act.goal_id ? goalTitleById.get(act.goal_id) : undefined) ??
    null
  )
}

const HOUR_HEIGHT = 80
const DEFAULT_START_HOUR = 8
const DEFAULT_END_HOUR = 19

export function WeeklyCalendarView({
  weekDays,
  activities,
  todayIso,
  currentMinutes,
  goalTitleById,
  courseTitleById,
  selectedActivityId,
  onSelectActivity,
}: WeeklyCalendarViewProps) {
  const timedActivities = activities.filter((a) => Boolean(a.start_time))
  const untimedActivities = activities.filter((a) => !a.start_time)

  // Ajusta janela de horas caso haja alguma atividade fora de 08:00–19:00
  let startHour = DEFAULT_START_HOUR
  let endHour = DEFAULT_END_HOUR
  for (const act of timedActivities) {
    const mins = parseTimeToMinutes(act.start_time)
    if (mins == null) continue
    const h = Math.floor(mins / 60)
    const endH = Math.ceil((mins + (act.estimated_minutes ?? 60)) / 60)
    if (h < startHour) startHour = h
    if (endH > endHour) endHour = Math.min(23, endH)
  }

  const hours = Array.from(
    { length: endHour - startHour + 1 },
    (_, index) => startHour + index,
  )
  const gridStartMinutes = startHour * 60
  const gridHeight = hours.length * HOUR_HEIGHT
  const showNowLine =
    weekDays.some((d) => d.iso === todayIso) &&
    currentMinutes >= gridStartMinutes &&
    currentMinutes <= (endHour + 1) * 60
  const nowTop = ((currentMinutes - gridStartMinutes) / 60) * HOUR_HEIGHT

  return (
    <div className="w-full max-w-full overflow-x-auto overscroll-x-contain rounded-[24px] border border-line bg-white">
      <div className="min-w-[840px]">
        {/* Cabeçalho dos dias */}
        <div className="grid grid-cols-[68px_repeat(7,minmax(0,1fr))] border-b border-line">
          <div className="border-r border-line-soft" />
          {weekDays.map((day) => {
            const isToday = day.iso === todayIso
            return (
              <div
                key={day.iso}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 border-r border-line-soft py-3.5 last:border-r-0',
                  isToday && 'bg-butter-100/60',
                )}
              >
                <span
                  className={cn(
                    'text-[11px] leading-3.5 font-semibold tracking-[0.06em] uppercase',
                    isToday ? 'text-foreground' : 'text-ink-subtle',
                  )}
                >
                  {isToday ? `${day.shortWeekday} · HOJE` : day.shortWeekday}
                </span>
                <span
                  className={cn(
                    'flex size-9 items-center justify-center rounded-full font-heading text-[20px] leading-6 font-extrabold tracking-[-0.03em]',
                    isToday ? 'bg-primary text-foreground' : 'text-foreground',
                  )}
                >
                  {day.dayNumber}
                </span>
              </div>
            )
          })}
        </div>

        {/* Faixa superior "Sem horário" */}
        {untimedActivities.length > 0 && (
          <div className="grid grid-cols-[68px_repeat(7,minmax(0,1fr))] border-b border-line bg-cream/60">
            <div className="flex items-center justify-center border-r border-line-soft px-2 py-2.5 text-center text-[10px] leading-3 font-semibold tracking-[0.04em] text-ink-subtle uppercase">
              Sem horário
            </div>
            {weekDays.map((day) => {
              const dayUntimed = untimedActivities.filter(
                (a) => a.scheduled_date === day.iso,
              )
              const isToday = day.iso === todayIso
              return (
                <div
                  key={day.iso}
                  className={cn(
                    'flex flex-col gap-1.5 border-r border-line-soft p-1.5 last:border-r-0',
                    isToday && 'bg-butter-100/40',
                  )}
                >
                  {dayUntimed.map((act) => {
                    const colorGroup =
                      ACTIVITY_COLOR_GROUP_MAP[
                        ACTIVITY_COLOR_GROUP_BY_TYPE[act.activity_type]
                      ]
                    const priorityInfo = ACTIVITY_PRIORITY_MAP[act.priority]
                    const displayStatus = getDisplayActivityStatus(act, todayIso)
                    const durationLabel = formatDurationPt(act.estimated_minutes)
                    const contextLabel = getActivityContextLabel(
                      act,
                      courseTitleById,
                      goalTitleById,
                    )
                    const isSelected = selectedActivityId === act.id
                    return (
                      <button
                        key={act.id}
                        type="button"
                        title={contextLabel ? `${act.title} · ${contextLabel}` : act.title}
                        onClick={(e) =>
                          onSelectActivity(act, e.currentTarget.getBoundingClientRect())
                        }
                        className={cn(
                          'w-full cursor-pointer rounded-[10px] border-l-4 px-2.5 py-2 text-left transition-all hover:brightness-[0.98]',
                          colorGroup.borderClass,
                          colorGroup.bgClass,
                          act.status === 'cancelled' && 'opacity-60',
                          isSelected && 'ring-2 ring-foreground',
                        )}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <p
                            className={cn(
                              'line-clamp-2 text-xs leading-[15px] font-semibold text-foreground',
                              act.status === 'cancelled' && 'line-through',
                            )}
                          >
                            {act.title}
                          </p>
                          <span
                            title={`Prioridade ${priorityInfo.label.toLowerCase()}`}
                            aria-label={`Prioridade ${priorityInfo.label.toLowerCase()}`}
                            className={cn('mt-0.5 shrink-0', priorityInfo.textClass)}
                          >
                            <Flag className="size-3 stroke-[2.2]" />
                          </span>
                        </div>
                        {contextLabel && (
                          <p className="mt-0.5 truncate text-[11px] leading-3.5 font-medium text-ink-muted">
                            {contextLabel}
                          </p>
                        )}
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] leading-3.5 text-ink-muted">
                          {durationLabel && <span>{durationLabel}</span>}
                          {displayStatus === 'completed' && (
                            <Check className="size-3 stroke-[2.4] text-success" />
                          )}
                          {displayStatus === 'rescheduled' && (
                            <Calendar className="size-3 stroke-[2] text-ink-muted" />
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              )
            })}
          </div>
        )}

        {/* Grade de horários */}
        <div className="relative grid grid-cols-[68px_repeat(7,minmax(0,1fr))]">
          {/* Eixo de horas */}
          <div
            className="relative border-r border-line-soft"
            style={{ height: `${gridHeight}px` }}
          >
            {hours.map((hour, idx) => (
              <div
                key={hour}
                style={{ top: `${idx * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
                className="absolute inset-x-0 flex items-start justify-end pr-3 pt-1.5 text-[11px] leading-3 font-medium text-ink-subtle"
              >
                {`${String(hour).padStart(2, '0')}:00`}
              </div>
            ))}

            {showNowLine && (
              <div
                style={{ top: `${nowTop}px` }}
                className="pointer-events-none absolute right-1.5 z-20 -translate-y-1/2 rounded-full bg-foreground px-1.5 py-0.5 text-[10px] leading-3 font-bold text-white"
              >
                {formatMinutesToTime(currentMinutes)}
              </div>
            )}
          </div>

          {/* Colunas dos 7 dias */}
          {weekDays.map((day) => {
            const isToday = day.iso === todayIso
            const dayTimed = timedActivities.filter(
              (a) => a.scheduled_date === day.iso,
            )

            return (
              <div
                key={day.iso}
                style={{ height: `${gridHeight}px` }}
                className={cn(
                  'relative border-r border-line-soft last:border-r-0',
                  isToday && 'bg-butter-100/35',
                )}
              >
                {/* Linhas horizontais por hora */}
                {hours.map((hour, idx) => (
                  <div
                    key={hour}
                    style={{ top: `${idx * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
                    className="pointer-events-none absolute inset-x-0 border-b border-line-soft/80"
                  />
                ))}

                {/* Linha da hora atual no dia de hoje */}
                {showNowLine && isToday && (
                  <div
                    style={{ top: `${nowTop}px` }}
                    className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
                  >
                    <span className="-ml-1 size-2 rounded-full bg-foreground" />
                    <div className="h-[1.5px] flex-1 bg-foreground" />
                  </div>
                )}

                {/* Cards de atividades */}
                {dayTimed.map((act) => {
                  const startMin = parseTimeToMinutes(act.start_time) ?? gridStartMinutes
                  const durationMin = Math.max(act.estimated_minutes ?? 60, 45)
                  const contextLabel = getActivityContextLabel(
                    act,
                    courseTitleById,
                    goalTitleById,
                  )
                  const minHeight = contextLabel ? 58 : 54
                  const topPx = ((startMin - gridStartMinutes) / 60) * HOUR_HEIGHT + 2
                  const heightPx = Math.max((durationMin / 60) * HOUR_HEIGHT - 4, minHeight)
                  const isCompact = heightPx < 70
                  const colorGroup =
                    ACTIVITY_COLOR_GROUP_MAP[
                      ACTIVITY_COLOR_GROUP_BY_TYPE[act.activity_type]
                    ]
                  const priorityInfo = ACTIVITY_PRIORITY_MAP[act.priority]
                  const displayStatus = getDisplayActivityStatus(act, todayIso)
                  const timeLabel = formatTimeShort(act.start_time)
                  const durationLabel = formatDurationPt(act.estimated_minutes)
                  const isSelected = selectedActivityId === act.id

                  return (
                    <button
                      key={act.id}
                      type="button"
                      title={contextLabel ? `${act.title} · ${contextLabel}` : act.title}
                      onClick={(e) =>
                        onSelectActivity(act, e.currentTarget.getBoundingClientRect())
                      }
                      style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                      className={cn(
                        'absolute inset-x-1.5 z-10 flex cursor-pointer flex-col justify-between overflow-hidden rounded-[12px] border-l-4 px-2.5 py-1.5 text-left transition-all hover:z-20 hover:brightness-[0.98]',
                        colorGroup.borderClass,
                        colorGroup.bgClass,
                        act.status === 'cancelled' && 'opacity-60',
                        isSelected && 'z-20 ring-2 ring-foreground',
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex items-start justify-between gap-1">
                          <p
                            className={cn(
                              'text-xs leading-[15px] font-semibold text-foreground',
                              isCompact || (contextLabel && heightPx < 84)
                                ? 'truncate'
                                : 'line-clamp-2',
                              act.status === 'cancelled' && 'line-through',
                            )}
                          >
                            {act.title}
                          </p>
                          <span
                            title={`Prioridade ${priorityInfo.label.toLowerCase()}`}
                            aria-label={`Prioridade ${priorityInfo.label.toLowerCase()}`}
                            className={cn('mt-0.5 shrink-0', priorityInfo.textClass)}
                          >
                            <Flag className="size-3 stroke-[2.2]" />
                          </span>
                        </div>
                        {contextLabel && (
                          <p className="mt-0.5 truncate text-[11px] leading-3.5 font-medium text-ink-muted">
                            {contextLabel}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1 text-[11px] leading-3.5 text-ink-muted">
                        <span>
                          {timeLabel}
                          {durationLabel ? ` · ${durationLabel}` : ''}
                        </span>
                        {displayStatus === 'completed' && (
                          <Check className="size-3 stroke-[2.5] text-success" />
                        )}
                        {displayStatus === 'rescheduled' && (
                          <Calendar className="size-3 stroke-[2] text-ink-muted" />
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
