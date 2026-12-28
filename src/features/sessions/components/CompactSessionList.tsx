import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { StudySession } from '../types'
import {
  computeAccuracyPercent,
  formatBreadcrumbDatePt,
  formatDurationCompact,
  formatTimeInTimezone,
} from '../utils'

interface CompactSessionListProps {
  sessions: StudySession[]
  timezone?: string | null
  courseTitleById?: Map<string, string>
  initialLimit?: number
}

export function CompactSessionList({
  sessions,
  timezone,
  courseTitleById,
  initialLimit = 5,
}: CompactSessionListProps) {
  const [showAll, setShowAll] = useState(false)
  const visibleSessions = showAll ? sessions : sessions.slice(0, initialLimit)

  return (
    <div className="flex flex-col gap-3">
      <div className="divide-y divide-line overflow-hidden rounded-[20px] border border-border bg-white">
        {visibleSessions.map((session) => {
        const title = session.content_topic || 'Sessão de estudo'
        const courseTitle =
          session.course_id && courseTitleById
            ? courseTitleById.get(session.course_id)
            : undefined

        const metaParts: string[] = [
          formatBreadcrumbDatePt(session.session_date),
          `${formatTimeInTimezone(session.started_at, timezone)} – ${formatTimeInTimezone(session.ended_at, timezone)}`,
        ]
        if (courseTitle) metaParts.push(courseTitle)

        const metricsParts: string[] = []
        if (session.pages_read && session.pages_read > 0) {
          metricsParts.push(
            `${session.pages_read} ${session.pages_read === 1 ? 'página' : 'páginas'}`,
          )
        }
        if (session.video_minutes && session.video_minutes > 0) {
          metricsParts.push(`${formatDurationCompact(session.video_minutes)} de vídeo`)
        }
        const hasQuestions =
          session.questions_total != null &&
          session.questions_total > 0 &&
          session.questions_correct != null
        const accuracy = computeAccuracyPercent(
          session.questions_total,
          session.questions_correct,
        )

        return (
          <Link
            key={session.id}
            to={`/sessoes/${session.id}`}
            className="group flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-cream/60 sm:flex-row sm:items-center sm:gap-5"
          >
            <div className="w-[88px] shrink-0">
              <p className="font-heading text-base leading-5 font-extrabold tracking-[-0.02em] text-foreground">
                {formatDurationCompact(session.duration_minutes ?? 0)}
              </p>
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm leading-5 font-bold text-foreground">
                {title}
              </p>
              <p className="mt-0.5 truncate text-xs text-ink-muted">
                {metaParts.join(' · ')}
              </p>
              {(metricsParts.length > 0 || hasQuestions) && (
                <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-muted">
                  {metricsParts.length > 0 && <span>{metricsParts.join(' · ')}</span>}
                  {metricsParts.length > 0 && hasQuestions && <span aria-hidden>·</span>}
                  {hasQuestions && (
                    <strong className="font-semibold text-foreground">
                      {session.questions_correct} de {session.questions_total} questões
                      {accuracy !== null ? ` (${accuracy}%)` : ''}
                    </strong>
                  )}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {session.is_review && (
                <span className="inline-flex h-[24px] items-center rounded-full bg-success-bg px-2.5 text-[11px] font-semibold text-success-text">
                  Revisão
                </span>
              )}
              <ArrowRight className="size-4 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
            </div>
          </Link>
        )
      })}
      </div>

      {sessions.length > initialLimit && (
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="inline-flex h-9 cursor-pointer items-center self-start rounded-full border border-border bg-white px-4 text-xs font-semibold text-foreground transition-colors hover:bg-sand-100/70"
        >
          {showAll ? 'Mostrar menos' : `Ver todas (${sessions.length})`}
        </button>
      )}
    </div>
  )
}
