import { Check } from 'lucide-react'
import { cn } from 'cn'
import type { DisplayActivityStatus } from '../types'
import { DISPLAY_STATUS_CONFIG } from '../utils'

interface ActivityStatusBadgeProps {
  status: DisplayActivityStatus
  className?: string
}

export function ActivityStatusBadge({ status, className }: ActivityStatusBadgeProps) {
  if (status !== 'completed' && status !== 'rescheduled') {
    return null
  }

  const config = DISPLAY_STATUS_CONFIG[status]

  return (
    <span
      className={cn(
        'inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-full px-3 text-xs leading-4 font-semibold',
        config.bgClass,
        config.textClass,
        className,
      )}
    >
      {status === 'completed' && <Check className="size-3.5 stroke-[2.4]" />}
      <span>{config.label}</span>
    </span>
  )
}
