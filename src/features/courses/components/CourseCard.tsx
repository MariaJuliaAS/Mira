import { useRef } from 'react'
import { Check, Clock, ImagePlus, Play, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from 'cn'
import type { Course, CourseStatus } from '../types'
import { COURSE_STATUS_CONFIG, formatHoursShort } from '../utils'
import { CourseCover } from './CourseCover'

interface CourseCardProps {
  course: Course
  goalTitle?: string | null
  isBusy?: boolean
  onChangeStatus: (course: Course, nextStatus: CourseStatus) => void
  onUploadCover: (course: Course, file: File) => void
}

export function CourseCard({
  course,
  goalTitle,
  isBusy = false,
  onChangeStatus,
  onUploadCover,
}: CourseCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const statusStyle = COURSE_STATUS_CONFIG[course.status]

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    onUploadCover(course, file)
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-[22px] border border-border bg-white transition-colors hover:border-border-strong">
      <div className="relative">
        <Link
          to={`/cursos/${course.id}`}
          aria-label={`Abrir curso ${course.title}`}
          className="block"
        >
          <CourseCover
            title={course.title}
            platform={course.platform}
            coverUrl={course.signedCoverUrl}
            coverColor={course.cover_color}
            variant="banner"
          />
        </Link>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          title="Alterar capa do curso"
          aria-label={`Alterar capa de ${course.title}`}
          disabled={isBusy}
          onClick={() => fileInputRef.current?.click()}
          className="absolute top-3 right-3 flex size-8 cursor-pointer items-center justify-center rounded-lg bg-white/90 text-foreground shadow-xs backdrop-blur-xs transition-colors hover:bg-white disabled:opacity-50"
        >
          <ImagePlus className="size-4 stroke-[1.9]" />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                'inline-flex h-[26px] items-center gap-1.5 rounded-[13px] px-2.5 text-xs leading-4 font-semibold',
                statusStyle.bg,
                statusStyle.text,
              )}
            >
              {course.status === 'completed' ? (
                <Check className="size-3 stroke-[2.6]" />
              ) : (
                <span className={cn('size-1.5 rounded-full', statusStyle.dot)} />
              )}
              {statusStyle.label}
            </span>

            <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
              {course.total_hours != null && (
                <Clock className="size-3.5 shrink-0 stroke-[1.8] text-ink-subtle" />
              )}
              {formatHoursShort(course.total_hours)}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <Link
              to={`/cursos/${course.id}`}
              className="line-clamp-2 font-heading text-[20px] leading-6 font-extrabold tracking-[-0.03em] text-foreground transition-opacity hover:opacity-80"
            >
              {course.title}
            </Link>
            {course.platform && (
              <p className="truncate text-xs leading-4 text-ink-muted">
                {course.platform}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-line-soft pt-3.5">
          <div className="flex items-center gap-1.5 text-xs leading-4">
            <Target className="size-3.5 shrink-0 stroke-[1.9] text-ink-subtle" />
            <span
              className={cn(
                'truncate',
                goalTitle ? 'font-medium text-foreground' : 'text-ink-subtle',
              )}
            >
              {goalTitle || 'Sem objetivo vinculado'}
            </span>
          </div>

          {course.status === 'not_started' && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onChangeStatus(course, 'in_progress')}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
            >
              <Play className="size-3.5 fill-current stroke-[2]" />
              Iniciar curso
            </button>
          )}

          {course.status === 'in_progress' && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onChangeStatus(course, 'completed')}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-white text-xs font-semibold text-foreground transition-colors hover:bg-sand-100/70 disabled:opacity-50"
            >
              <Check className="size-3.5 stroke-[2.2]" />
              Finalizar curso
            </button>
          )}

          {course.status === 'completed' && (
            <div className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-sand-100 text-xs font-semibold text-ink-muted">
              <Check className="size-3.5 stroke-[2.2]" />
              Curso finalizado
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
