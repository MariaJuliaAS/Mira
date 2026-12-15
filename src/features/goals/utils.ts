import type { GoalStatus, GoalTab } from './types'

const MONTHS_PT = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
]

export const GOAL_STATUS_CONFIG: Record<
  GoalStatus,
  { label: string; bg: string; dot: string; text: string }
> = {
  active: {
    label: 'Ativo',
    bg: 'bg-success-bg',
    dot: 'bg-success',
    text: 'text-success-text',
  },
  paused: {
    label: 'Pausado',
    bg: 'bg-sand-100',
    dot: 'bg-ink-disabled',
    text: 'text-ink-muted',
  },
  completed: {
    label: 'Concluído',
    bg: 'bg-success-bg',
    dot: 'bg-success',
    text: 'text-success-text',
  },
  archived: {
    label: 'Arquivado',
    bg: 'bg-sand-100',
    dot: 'bg-ink-disabled',
    text: 'text-ink-muted',
  },
}

export function getGoalTab(status: GoalStatus): GoalTab {
  if (status === 'completed') return 'concluidos'
  if (status === 'archived') return 'arquivados'
  return 'ativos'
}

export interface DeadlineInfo {
  dateLabel: string
  remainingLabel: string
  isUrgent: boolean
}

export function formatGoalDeadline(targetDate: string | null): DeadlineInfo | null {
  if (!targetDate) return null

  const parts = targetDate.split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null

  const [year, month, day] = parts
  const dateLabel = `${String(day).padStart(2, '0')} ${MONTHS_PT[month - 1] ?? ''} ${year}`

  const today = new Date()
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  const targetUtc = Date.UTC(year, month - 1, day)
  const diffDays = Math.round((targetUtc - todayUtc) / 86_400_000)

  if (diffDays < 0) {
    const overdue = Math.abs(diffDays)
    const remainingLabel =
      overdue === 1 ? 'venceu há 1 dia' : `venceu há ${overdue} dias`
    return { dateLabel, remainingLabel, isUrgent: true }
  }

  if (diffDays === 0) {
    return { dateLabel, remainingLabel: 'vence hoje', isUrgent: true }
  }

  if (diffDays < 14) {
    const remainingLabel =
      diffDays === 1 ? 'falta 1 dia' : `faltam ${diffDays} dias`
    return { dateLabel, remainingLabel, isUrgent: true }
  }

  if (diffDays < 60) {
    const weeks = Math.round(diffDays / 7)
    const remainingLabel =
      weeks === 1 ? 'falta 1 semana' : `faltam ${weeks} semanas`
    return { dateLabel, remainingLabel, isUrgent: diffDays <= 45 }
  }

  const months = Math.round(diffDays / 30)
  const remainingLabel =
    months === 1 ? 'falta 1 mês' : `faltam ${months} meses`
  return { dateLabel, remainingLabel, isUrgent: false }
}

export function getLastEightWeekLabels(): string[] {
  const now = new Date()
  const labels: string[] = []
  for (let i = 7; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(now.getDate() - i * 7)
    const day = String(d.getDate()).padStart(2, '0')
    const month = MONTHS_PT[d.getMonth()] ?? ''
    labels.push(`${day} ${month}`)
  }
  return labels
}
