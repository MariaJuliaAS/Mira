import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowRight,
  Bookmark,
  ChevronLeft,
  ListChecks,
  Pencil,
  RefreshCw,
  Target,
  Trash2,
} from 'lucide-react'
import { useAuth } from '@/features/auth/context/AuthContext'
import {
  ACTIVITY_COLOR_GROUP_BY_TYPE,
  ACTIVITY_COLOR_GROUP_MAP,
  ACTIVITY_TYPE_LABELS,
  getTodayInTimezone,
} from '@/features/planning/utils'
import { DeleteSessionModal } from '../components/DeleteSessionModal'
import { EditSessionModal } from '../components/EditSessionModal'
import { useSessionDetail } from '../hooks/useSessionDetail'
import {
  computeAccuracyPercent,
  formatBreadcrumbDatePt,
  formatDurationCompact,
  formatDurationZeroPaddedHours,
  formatLongDatePt,
  formatRelativeRegisteredLabel,
  formatTimeInTimezone,
} from '../utils'

export function SessionDetailPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const { profile } = useAuth()
  const todayIso = useMemo(
    () => getTodayInTimezone(profile?.timezone),
    [profile?.timezone],
  )

  const { session, weekSessions, studyGoals, lookup, isLoading, error, refetch } =
    useSessionDetail(sessionId)

  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const weekIndicators = useMemo(() => {
    if (!session) {
      return {
        weekTotalMinutes: 0,
        activeDaysCount: 0,
        dayWillLeaveGoal: false,
        activeDaysAfterDelete: 0,
      }
    }

    const weekTotalMinutes = weekSessions.reduce(
      (acc, s) => acc + (s.duration_minutes ?? 0),
      0,
    )
    const daysSet = new Set(weekSessions.map((s) => s.session_date))
    const sameDayOtherSessions = weekSessions.filter(
      (s) => s.session_date === session.session_date && s.id !== session.id,
    )
    const dayWillLeaveGoal = sameDayOtherSessions.length === 0
    const activeDaysAfterDelete = Math.max(
      0,
      daysSet.size - (dayWillLeaveGoal ? 1 : 0),
    )

    return {
      weekTotalMinutes,
      activeDaysCount: daysSet.size,
      dayWillLeaveGoal,
      activeDaysAfterDelete,
    }
  }, [session, weekSessions])

  if (isLoading) {
    return (
      <div className="mx-auto flex w-full max-w-[1192px] flex-col gap-6 px-6 py-8 md:px-10 lg:px-14 lg:pt-10 lg:pb-14">
        <div className="h-6 w-56 animate-pulse rounded bg-sand-100" />
        <div className="h-12 w-2/3 animate-pulse rounded bg-sand-100" />
        <div className="h-28 w-full animate-pulse rounded-[20px] bg-sand-100" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px]">
          <div className="h-64 animate-pulse rounded-[20px] bg-sand-100" />
          <div className="h-64 animate-pulse rounded-[20px] bg-sand-100" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-[1192px] px-6 py-8 md:px-10 lg:px-14 lg:pt-10 lg:pb-14">
        <div className="mx-auto max-w-[720px] rounded-[20px] border border-line bg-white p-8 text-center">
          <p className="text-sm font-medium text-danger">{error}</p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void refetch()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-5 text-xs font-bold text-foreground"
            >
              <RefreshCw className="size-3.5" />
              Tentar novamente
            </button>
            <Link
              to="/sessoes"
              className="inline-flex h-10 items-center rounded-full border border-border bg-white px-5 text-xs font-bold text-foreground"
            >
              Voltar ao histórico
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="mx-auto w-full max-w-[1192px] px-6 py-8 md:px-10 lg:px-14 lg:pt-10 lg:pb-14">
        <div className="mx-auto max-w-[720px] rounded-[20px] border border-line bg-white p-10 text-center">
          <h1 className="font-heading text-2xl font-extrabold text-foreground">
            Sessão não encontrada
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Esta sessão pode ter sido excluída ou o endereço informado não existe.
          </p>
          <Link
            to="/sessoes"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-foreground"
          >
            <ChevronLeft className="size-4" />
            Voltar para sessões
          </Link>
        </div>
      </div>
    )
  }

  const linkedGoal = session.goal_id ? lookup.goalsById.get(session.goal_id) : undefined
  const linkedCourse = session.course_id
    ? lookup.coursesById.get(session.course_id)
    : undefined
  const linkedActivity = session.activity_id
    ? lookup.activitiesById.get(session.activity_id)
    : undefined
  const linkedBook = session.book_id
    ? lookup.booksById.get(session.book_id)
    : undefined

  const sessionTitle =
    session.content_topic || linkedActivity?.title || 'Sessão livre'

  const activityColorGroup = linkedActivity
    ? ACTIVITY_COLOR_GROUP_MAP[
        ACTIVITY_COLOR_GROUP_BY_TYPE[linkedActivity.activity_type]
      ]
    : null

  const startStr = formatTimeInTimezone(session.started_at, profile?.timezone)
  const endStr = formatTimeInTimezone(session.ended_at, profile?.timezone)
  const pauseMinutes = Math.round(session.paused_seconds / 60)
  const pauseLabel =
    pauseMinutes > 0
      ? `pausas de ${pauseMinutes} min descontadas`
      : 'sem pausas'

  const hasQuestions =
    session.questions_total != null &&
    session.questions_total > 0 &&
    session.questions_correct != null
  const incorrectCount = hasQuestions
    ? (session.questions_total ?? 0) - (session.questions_correct ?? 0)
    : 0
  const accuracy = computeAccuracyPercent(
    session.questions_total,
    session.questions_correct,
  )

  const weeklyDaysGoal = studyGoals?.weekly_days_goal ?? null
  const goalMet =
    weeklyDaysGoal != null &&
    weeklyDaysGoal > 0 &&
    weekIndicators.activeDaysCount >= weeklyDaysGoal

  return (
    <div className="mx-auto flex w-full max-w-[1192px] flex-col gap-8 px-6 py-8 md:px-10 lg:px-14 lg:pt-10 lg:pb-14">
      {/* Breadcrumb */}
      <nav aria-label="Navegação estrutural" className="flex items-center gap-2 text-xs">
        <Link
          to="/sessoes"
          className="inline-flex items-center gap-1 font-medium text-ink-muted transition-colors hover:text-foreground"
        >
          <ChevronLeft className="size-3.5" />
          Histórico de estudos
        </Link>
        <span className="text-ink-subtle">/</span>
        <span className="font-semibold text-foreground">
          Sessão de {formatBreadcrumbDatePt(session.session_date)}
        </span>
      </nav>

      {/* Cabeçalho com ações */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            {activityColorGroup ? (
              <span
                className={`inline-flex h-[26px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-foreground ${activityColorGroup.chipBgClass}`}
              >
                <span
                  className={`size-1.5 rounded-full ${activityColorGroup.dotClass}`}
                />
                {activityColorGroup.label}
              </span>
            ) : (
              <span className="inline-flex h-[26px] items-center rounded-full bg-sand-100 px-3 text-xs font-semibold text-ink-muted">
                Sessão livre
              </span>
            )}
            <span className="text-xs text-ink-muted">
              {formatRelativeRegisteredLabel(session, todayIso, profile?.timezone)}
            </span>
          </div>

          <h1 className="mt-3 font-heading text-[32px] leading-[36px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[40px] sm:leading-[44px]">
            {sessionTitle}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80"
          >
            <Pencil className="size-4 stroke-[2]" />
            Editar sessão
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-white px-5 text-sm font-bold text-danger transition-colors hover:bg-danger-bg/40"
          >
            <Trash2 className="size-4 stroke-[2]" />
            Excluir
          </button>
        </div>
      </header>

      {/* Banner resumo amarelo */}
      <section className="grid grid-cols-1 gap-6 rounded-[20px] bg-butter-100 p-6 md:grid-cols-[200px_1fr_220px] md:items-center">
        <div>
          <p className="text-[11px] font-bold tracking-[0.06em] text-ink-muted uppercase">
            TEMPO ESTUDADO
          </p>
          <p className="mt-1 font-heading text-[36px] leading-10 font-extrabold tracking-[-0.03em] text-foreground">
            {formatDurationZeroPaddedHours(session.duration_minutes ?? 0)}
          </p>
        </div>

        <div className="md:border-l md:border-line md:pl-6">
          <p className="text-xs font-medium text-ink-muted">Data</p>
          <p className="mt-0.5 text-sm font-bold text-foreground">
            {formatLongDatePt(session.session_date)}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {startStr} → {endStr} · {pauseLabel}
          </p>
        </div>

        <div className="md:border-l md:border-line md:pl-6">
          <p className="text-xs font-medium text-ink-muted">Revisão</p>
          <p className="mt-0.5 text-sm font-bold text-foreground">
            {session.is_review
              ? 'Sessão marcada como revisão'
              : 'Não foi uma sessão de revisão'}
          </p>
        </div>
      </section>

      {/* Corpo 2 colunas */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_320px]">
        {/* Coluna esquerda */}
        <div className="space-y-9">
          {/* Relacionado a */}
          <section>
            <h2 className="font-heading text-xl font-extrabold tracking-[-0.02em] text-foreground">
              Relacionado a
            </h2>

            {!linkedGoal && !linkedCourse && !linkedActivity && !linkedBook ? (
              <p className="mt-3 text-sm text-ink-muted">
                Sessão livre — nenhum objetivo, curso ou atividade vinculado.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-line border-t border-b border-line">
                {linkedGoal && (
                  <RelatedRow
                    icon={<Target className="size-4 stroke-[2]" />}
                    label="Objetivo"
                    title={linkedGoal.title}
                    deleted={linkedGoal.deleted_at !== null}
                    to={
                      linkedGoal.deleted_at === null
                        ? `/objetivos/${linkedGoal.id}`
                        : null
                    }
                  />
                )}
                {linkedCourse && (
                  <RelatedRow
                    icon={<Bookmark className="size-4 stroke-[2]" />}
                    label="Curso"
                    title={
                      linkedCourse.platform
                        ? `${linkedCourse.title} · ${linkedCourse.platform}`
                        : linkedCourse.title
                    }
                    deleted={linkedCourse.deleted_at !== null}
                    to={
                      linkedCourse.deleted_at === null
                        ? `/cursos/${linkedCourse.id}`
                        : null
                    }
                  />
                )}
                {linkedBook && (
                  <RelatedRow
                    icon={<Bookmark className="size-4 stroke-[2]" />}
                    label="Livro"
                    title={
                      linkedBook.author
                        ? `${linkedBook.title} · ${linkedBook.author}`
                        : linkedBook.title
                    }
                    deleted={linkedBook.deleted_at !== null}
                    to={
                      linkedBook.deleted_at === null
                        ? `/biblioteca/${linkedBook.id}`
                        : null
                    }
                  />
                )}
                {linkedActivity && (
                  <RelatedRow
                    icon={<ListChecks className="size-4 stroke-[2]" />}
                    label="Atividade planejada"
                    title={`${linkedActivity.title} · ${ACTIVITY_TYPE_LABELS[linkedActivity.activity_type]}`}
                    deleted={linkedActivity.deleted_at !== null}
                    to={linkedActivity.deleted_at === null ? '/planejamento' : null}
                  />
                )}
              </div>
            )}
          </section>

          {/* O que foi estudado */}
          <section>
            <h2 className="font-heading text-xl font-extrabold tracking-[-0.02em] text-foreground">
              O que foi estudado
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-ink-muted">Páginas lidas</p>
                {session.pages_read != null && session.pages_read > 0 ? (
                  <p className="mt-1 font-heading text-3xl font-extrabold tracking-[-0.03em] text-foreground">
                    {session.pages_read}
                    <span className="ml-1.5 font-sans text-sm font-normal text-ink-muted">
                      {session.pages_read === 1 ? 'página' : 'páginas'}
                    </span>
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-ink-subtle">Não informado</p>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-ink-muted">
                  Vídeos assistidos
                </p>
                {session.video_minutes != null && session.video_minutes > 0 ? (
                  <p className="mt-1 font-heading text-3xl font-extrabold tracking-[-0.03em] text-foreground">
                    {formatDurationZeroPaddedHours(session.video_minutes)}
                    <span className="ml-2 font-sans text-xs font-normal text-ink-muted">
                      já incluídos nos{' '}
                      {formatDurationCompact(session.duration_minutes ?? 0)} da sessão
                    </span>
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-ink-subtle">Não informado</p>
                )}
              </div>
            </div>
          </section>

          {/* Desempenho em questões */}
          <section className="border-t border-line pt-7">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-heading text-xl font-extrabold tracking-[-0.02em] text-foreground">
                Desempenho em questões
              </h2>
              {accuracy !== null && (
                <span className="font-heading text-lg font-extrabold text-success-text">
                  {accuracy}% de acertos
                </span>
              )}
            </div>

            {hasQuestions ? (
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap items-center gap-10">
                  <div>
                    <p className="text-xs font-medium text-ink-muted">Resolvidas</p>
                    <p className="mt-0.5 font-heading text-3xl font-extrabold text-foreground">
                      {session.questions_total}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-ink-muted">Corretas</p>
                    <p className="mt-0.5 font-heading text-3xl font-extrabold text-success-text">
                      {session.questions_correct}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-ink-muted">Incorretas</p>
                    <p className="mt-0.5 font-heading text-3xl font-extrabold text-danger">
                      {incorrectCount}
                    </p>
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-sand-100">
                  <div
                    className="h-full rounded-full bg-butter-600 transition-all"
                    style={{ width: `${accuracy ?? 0}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-ink-subtle">
                Nenhuma questão registrada nesta sessão.
              </p>
            )}
          </section>

          {/* Observações */}
          <section className="border-t border-line pt-7">
            <h2 className="font-heading text-xl font-extrabold tracking-[-0.02em] text-foreground">
              Observações
            </h2>
            {session.notes ? (
              <div className="mt-3 rounded-[16px] bg-sand-100/70 p-5 text-[15px] leading-[24px] whitespace-pre-wrap text-foreground">
                {session.notes}
              </div>
            ) : (
              <p className="mt-3 text-sm text-ink-subtle">
                Nenhuma observação registrada para esta sessão.
              </p>
            )}
          </section>
        </div>

        {/* Coluna direita: Esta sessão nos indicadores */}
        <aside className="space-y-6 lg:border-l lg:border-line lg:pl-8">
          <h2 className="font-heading text-xl font-extrabold tracking-[-0.02em] text-foreground">
            Esta sessão nos indicadores
          </h2>

          <div className="divide-y divide-line">
            <div className="py-4 first:pt-0">
              <p className="text-xs font-medium text-ink-muted">Horas da semana</p>
              <p className="mt-1 font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground">
                +{formatDurationZeroPaddedHours(session.duration_minutes ?? 0)}
                <span className="ml-2 font-sans text-xs font-normal text-ink-muted">
                  de {formatDurationZeroPaddedHours(weekIndicators.weekTotalMinutes)}
                </span>
              </p>
            </div>

            <div className="py-4">
              <p className="text-xs font-medium text-ink-muted">
                Meta de dias da semana
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground">
                {weeklyDaysGoal
                  ? `${weekIndicators.activeDaysCount} de ${weeklyDaysGoal}`
                  : `${weekIndicators.activeDaysCount} ${
                      weekIndicators.activeDaysCount === 1
                        ? 'dia ativo'
                        : 'dias ativos'
                    }`}
                {goalMet && (
                  <span className="ml-2 font-sans text-xs font-semibold text-success-text">
                    meta atingida
                  </span>
                )}
              </p>
            </div>

            <div className="py-4">
              <p className="text-xs font-medium text-ink-muted">
                Questões na semana
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground">
                +{session.questions_total ?? 0}
                {accuracy !== null && (
                  <span className="ml-2 font-sans text-xs font-normal text-ink-muted">
                    {accuracy}% de acertos
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="rounded-[16px] bg-butter-100 p-4 text-xs leading-5 text-ink-muted">
            Ao editar ou excluir esta sessão, as horas, os dias ativos, a consistência e os
            relatórios são recalculados automaticamente.
          </div>
        </aside>
      </div>

      {/* Modais */}
      <EditSessionModal
        open={editOpen}
        session={session}
        lookup={lookup}
        onClose={() => setEditOpen(false)}
        onUpdated={() => void refetch()}
      />

      <DeleteSessionModal
        open={deleteOpen}
        session={session}
        sessionTitle={sessionTitle}
        dayWillLeaveGoal={weekIndicators.dayWillLeaveGoal}
        activeDaysAfterDelete={weekIndicators.activeDaysAfterDelete}
        weeklyDaysGoal={weeklyDaysGoal}
        onClose={() => setDeleteOpen(false)}
        onDeleted={() => navigate('/sessoes', { replace: true })}
      />
    </div>
  )
}

interface RelatedRowProps {
  icon: React.ReactNode
  label: string
  title: string
  deleted: boolean
  to: string | null
}

function RelatedRow({ icon, label, title, deleted, to }: RelatedRowProps) {
  const inner = (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="flex min-w-0 items-center gap-3.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-butter-100 text-foreground">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-muted">{label}</p>
          <p className="truncate text-sm font-bold text-foreground">
            {title}
            {deleted && (
              <span className="ml-1.5 text-xs font-normal text-ink-subtle">
                (excluído)
              </span>
            )}
          </p>
        </div>
      </div>
      {to && (
        <ArrowRight className="size-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
      )}
    </div>
  )

  if (to) {
    return (
      <Link to={to} className="group block transition-colors hover:bg-cream/60">
        {inner}
      </Link>
    )
  }

  return <div>{inner}</div>
}
