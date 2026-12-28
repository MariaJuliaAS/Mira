import { useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronDown, ChevronLeft, Trash2, Upload } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { cn } from 'cn'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/features/auth/context/AuthContext'
import { useGoals } from '@/features/goals/hooks/useGoals'
import {
  createCourse,
  removeCourseCover,
  updateCourse,
  uploadCourseCover,
} from '../api'
import { CourseCover } from '../components/CourseCover'
import { useCourse } from '../hooks/useCourse'
import {
  courseFormSchema,
  validateCoverFile,
  type CourseFormValues,
} from '../schemas'
import { computeAveragePerLesson, COURSE_COVER_THEMES } from '../utils'

const inputClass =
  'h-12 rounded-[12px] border-border bg-white px-3.5 text-[15px] text-foreground placeholder:text-ink-subtle focus-visible:border-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/18 aria-invalid:border-destructive md:text-[15px]'

export function CourseFormPage() {
  const { courseId } = useParams<{ courseId: string }>()
  const isEditing = Boolean(courseId)
  const navigate = useNavigate()
  const { user } = useAuth()
  const { goals } = useGoals()
  const { course, isLoading: isLoadingCourse, error: loadError } = useCourse(courseId)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [removeExistingCover, setRemoveExistingCover] = useState(false)
  const [coverError, setCoverError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      title: '',
      platform: '',
      goalId: '',
      description: '',
      accessUrl: '',
      startDate: '',
      expectedEndDate: '',
      totalLessons: '',
      totalHours: '',
      completedLessons: '0',
      coverColor: 'butter',
    },
  })

  useEffect(() => {
    if (isEditing && course) {
      reset({
        title: course.title,
        platform: course.platform ?? '',
        goalId: course.goal_id ?? '',
        description: course.description ?? '',
        accessUrl: course.access_url ?? '',
        startDate: course.start_date ?? '',
        expectedEndDate: course.expected_end_date ?? '',
        totalLessons: course.total_lessons != null ? String(course.total_lessons) : '',
        totalHours: course.total_hours != null ? String(course.total_hours) : '',
        completedLessons: String(course.completed_lessons),
        coverColor: course.cover_color || 'butter',
      })
    }
  }, [isEditing, course, reset])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const watchedTitle = useWatch({ control, name: 'title' })
  const watchedPlatform = useWatch({ control, name: 'platform' })
  const watchedTotalLessons = useWatch({ control, name: 'totalLessons' })
  const watchedTotalHours = useWatch({ control, name: 'totalHours' })
  const watchedCoverColor = useWatch({ control, name: 'coverColor' })

  const parsedLessons = watchedTotalLessons ? Number(watchedTotalLessons) : null
  const parsedHours = watchedTotalHours
    ? Number(watchedTotalHours.replace(',', '.').replace(/h$/i, '').trim())
    : null
  const avgPerLesson = computeAveragePerLesson(
    parsedHours && !Number.isNaN(parsedHours) ? parsedHours : null,
    parsedLessons && !Number.isNaN(parsedLessons) ? parsedLessons : null,
  )

  const activeCoverUrl =
    previewUrl ?? (!removeExistingCover ? (course?.signedCoverUrl ?? null) : null)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const validationError = validateCoverFile(file)
    if (validationError) {
      setCoverError(validationError)
      return
    }

    setCoverError(null)
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setRemoveExistingCover(false)
  }

  const handleClearCover = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setSelectedFile(null)
    setPreviewUrl(null)
    setCoverError(null)
    if (course?.cover_path) {
      setRemoveExistingCover(true)
    }
  }

  const onSubmit = async (values: CourseFormValues) => {
    setSubmitError(null)

    const totalHoursNum = values.totalHours ? Number(values.totalHours) : null
    const totalLessonsNum = values.totalLessons ? Number(values.totalLessons) : null
    const completedLessonsNum = values.completedLessons
      ? Number(values.completedLessons)
      : 0

    try {
      if (isEditing && courseId) {
        await updateCourse(courseId, {
          title: values.title,
          platform: values.platform || null,
          goal_id: values.goalId || null,
          description: values.description || null,
          access_url: values.accessUrl || null,
          start_date: values.startDate || null,
          expected_end_date: values.expectedEndDate || null,
          total_hours: totalHoursNum,
          total_lessons: totalLessonsNum,
          completed_lessons: completedLessonsNum,
          cover_color: values.coverColor || 'butter',
          cover_icon: 'monitor-play',
        })

        if (selectedFile && user) {
          await uploadCourseCover(user.id, courseId, selectedFile)
        } else if (removeExistingCover && course?.cover_path) {
          await removeCourseCover(courseId, course.cover_path)
        }

        navigate(`/cursos/${courseId}`, { replace: true })
        return
      }

      const created = await createCourse({
        title: values.title,
        platform: values.platform || null,
        goal_id: values.goalId || null,
        description: values.description || null,
        access_url: values.accessUrl || null,
        start_date: values.startDate || null,
        expected_end_date: values.expectedEndDate || null,
        total_hours: totalHoursNum,
        total_lessons: totalLessonsNum,
        completed_lessons: completedLessonsNum,
        cover_color: values.coverColor || 'butter',
        cover_icon: 'monitor-play',
      })

      if (selectedFile && user) {
        await uploadCourseCover(user.id, created.id, selectedFile)
      }

      navigate(`/cursos/${created.id}`, { replace: true })
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Não foi possível salvar o curso.',
      )
    }
  }

  if (isEditing && isLoadingCourse) {
    return (
      <div className="mx-auto flex w-full max-w-[1192px] flex-col gap-6 px-6 py-8 md:px-10 lg:px-14 lg:pt-10 lg:pb-14">
        <div className="h-5 w-40 animate-pulse rounded bg-sand-100" />
        <div className="h-10 w-64 animate-pulse rounded-xl bg-sand-100" />
        <div className="h-96 w-full animate-pulse rounded-[20px] bg-sand-100/60" />
      </div>
    )
  }

  if (isEditing && (loadError || !course)) {
    return (
      <div className="mx-auto flex w-full max-w-[1192px] flex-col items-start gap-4 px-6 py-10 md:px-10 lg:px-14">
        <Link
          to="/cursos"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Voltar para Meus cursos
        </Link>
        <div className="w-full rounded-[24px] border border-border bg-white p-8">
          <h1 className="font-heading text-2xl font-extrabold text-foreground">
            {loadError ? 'Não foi possível carregar este curso' : 'Curso não encontrado'}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            {loadError ?? 'Ele pode ter sido excluído ou o endereço não existe.'}
          </p>
        </div>
      </div>
    )
  }

  const cancelPath = isEditing && courseId ? `/cursos/${courseId}` : '/cursos'

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mx-auto flex w-full max-w-[1192px] flex-col gap-8 px-6 py-8 md:px-10 lg:px-14 lg:pt-10 lg:pb-14"
    >
      <header className="flex flex-col gap-4 border-b border-line pb-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-[13px] leading-4 text-ink-muted"
        >
          <Link
            to="/cursos"
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <ChevronLeft className="size-3.5" />
            Meus cursos
          </Link>
          <span aria-hidden>/</span>
          <span className="truncate font-semibold text-foreground">
            {isEditing ? `Editar ${course?.title ?? 'curso'}` : 'Novo curso'}
          </span>
        </nav>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <h1 className="font-heading text-[34px] leading-[38px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[40px] sm:leading-[44px]">
              {isEditing ? 'Editar curso' : 'Cadastrar curso'}
            </h1>
            <p className="text-[15px] leading-[22px] text-ink-muted">
              Informe os dados principais e o total de aulas — sem precisar cadastrar aula por aula.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <Link
              to={cancelPath}
              className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-white px-5 text-sm font-semibold text-foreground transition-colors hover:bg-sand-100/80"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-foreground transition-colors hover:bg-butter-600/80 disabled:opacity-50"
            >
              {isSubmitting
                ? 'Salvando...'
                : isEditing
                  ? 'Salvar alterações'
                  : 'Salvar curso'}
            </button>
          </div>
        </div>
      </header>

      {submitError && (
        <div
          role="alert"
          className="rounded-[14px] bg-danger-bg px-4 py-3 text-sm text-danger"
        >
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.15fr_1fr]">
        {/* Coluna esquerda: Dados do curso */}
        <section className="flex flex-col gap-5">
          <h2 className="font-heading text-[20px] leading-6 font-extrabold tracking-[-0.03em] text-foreground">
            Dados do curso
          </h2>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="course-title" className="text-sm font-semibold text-foreground">
              Nome do curso
            </Label>
            <Input
              id="course-title"
              type="text"
              placeholder="Cálculo II"
              aria-invalid={!!errors.title}
              className={inputClass}
              {...register('title')}
            />
            {errors.title && (
              <p role="alert" className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="course-platform"
                  className="text-sm font-semibold text-foreground"
                >
                  Instituição ou plataforma
                </Label>
                <span className="text-xs text-ink-subtle">Opcional</span>
              </div>
              <Input
                id="course-platform"
                type="text"
                placeholder="Univesp"
                aria-invalid={!!errors.platform}
                className={inputClass}
                {...register('platform')}
              />
              {errors.platform && (
                <p role="alert" className="text-xs text-destructive">{errors.platform.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="course-goal"
                  className="text-sm font-semibold text-foreground"
                >
                  Objetivo relacionado
                </Label>
                <span className="text-xs text-ink-subtle">Opcional</span>
              </div>
              <div className="relative">
                <select
                  id="course-goal"
                  className="h-12 w-full cursor-pointer appearance-none rounded-[12px] border border-border bg-white pr-10 pl-3.5 text-[15px] text-foreground outline-none focus:border-foreground focus:ring-[3px] focus:ring-foreground/18"
                  {...register('goalId')}
                >
                  <option value="">Sem objetivo vinculado</option>
                  {goals.map((goal) => (
                    <option key={goal.id} value={goal.id}>
                      {goal.title}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-muted"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor="course-description"
                className="text-sm font-semibold text-foreground"
              >
                Descrição
              </Label>
              <span className="text-xs text-ink-subtle">Opcional</span>
            </div>
            <textarea
              id="course-description"
              rows={3}
              placeholder="Integrais definidas, técnicas de integração, séries numéricas e aplicações em computação."
              aria-invalid={!!errors.description}
              className="w-full resize-none rounded-[12px] border border-border bg-white px-3.5 py-3 text-[15px] leading-5 text-foreground outline-none placeholder:text-ink-subtle focus-visible:border-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/18 aria-invalid:border-destructive"
              {...register('description')}
            />
            {errors.description && (
              <p role="alert" className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor="course-access-url"
                className="text-sm font-semibold text-foreground"
              >
                Link de acesso
              </Label>
              <span className="text-xs text-ink-subtle">Opcional</span>
            </div>
            <Input
              id="course-access-url"
              type="url"
              placeholder="https://cursos.univesp.br/calculo-2"
              aria-invalid={!!errors.accessUrl}
              className={inputClass}
              {...register('accessUrl')}
            />
            {errors.accessUrl && (
              <p role="alert" className="text-xs text-destructive">{errors.accessUrl.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="course-start-date"
                  className="text-sm font-semibold text-foreground"
                >
                  Data de início
                </Label>
                <span className="text-xs text-ink-subtle">Opcional</span>
              </div>
              <Input
                id="course-start-date"
                type="date"
                className={inputClass}
                {...register('startDate')}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="course-end-date"
                  className="text-sm font-semibold text-foreground"
                >
                  Previsão de conclusão
                </Label>
                <span className="text-xs text-ink-subtle">Opcional</span>
              </div>
              <Input
                id="course-end-date"
                type="date"
                aria-invalid={!!errors.expectedEndDate}
                className={inputClass}
                {...register('expectedEndDate')}
              />
              {errors.expectedEndDate && (
                <p role="alert" className="text-xs text-destructive">
                  {errors.expectedEndDate.message}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Coluna direita: Aulas e carga horária + Capa */}
        <section className="flex flex-col gap-5 lg:border-l lg:border-line lg:pl-10">
          <h2 className="font-heading text-[20px] leading-6 font-extrabold tracking-[-0.03em] text-foreground">
            Aulas e carga horária
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="course-total-lessons"
                  className="text-sm font-semibold whitespace-nowrap text-foreground"
                >
                  Total de aulas
                </Label>
                <span className="shrink-0 text-xs text-ink-subtle">Opcional</span>
              </div>
              <Input
                id="course-total-lessons"
                type="number"
                min={1}
                step={1}
                placeholder="24"
                aria-invalid={!!errors.totalLessons}
                className={cn(inputClass, 'font-semibold')}
                {...register('totalLessons')}
              />
              {errors.totalLessons && (
                <p role="alert" className="text-xs text-destructive">
                  {errors.totalLessons.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="course-total-hours"
                  className="text-sm font-semibold whitespace-nowrap text-foreground"
                >
                  Carga horária (h)
                </Label>
                <span className="shrink-0 text-xs text-ink-subtle">Opcional</span>
              </div>
              <Input
                id="course-total-hours"
                type="text"
                inputMode="decimal"
                placeholder="36"
                aria-invalid={!!errors.totalHours}
                className={cn(inputClass, 'font-semibold')}
                {...register('totalHours')}
              />
              {errors.totalHours && (
                <p role="alert" className="text-xs text-destructive">{errors.totalHours.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-[16px] bg-butter-100 px-5 py-4">
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] leading-4 font-bold tracking-[0.06em] text-butter-text uppercase">
                MÉDIA ESTIMADA POR AULA
              </span>
              <span className="text-xs leading-4 text-ink-muted">
                {avgPerLesson && parsedHours && parsedLessons
                  ? `Calculada automaticamente (${parsedHours}h ÷ ${parsedLessons} aulas)`
                  : 'Preencha aulas e carga horária para calcular'}
              </span>
            </div>
            <span className="font-heading text-[22px] leading-7 font-extrabold tracking-[-0.02em] whitespace-nowrap text-foreground">
              {avgPerLesson ?? '—'}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor="course-completed-lessons"
                className="text-sm font-semibold text-foreground"
              >
                Aulas já concluídas
              </Label>
              <span className="text-xs text-ink-subtle">Opcional · se já começou</span>
            </div>
            <div className="relative">
              <Input
                id="course-completed-lessons"
                type="number"
                min={0}
                step={1}
                aria-invalid={!!errors.completedLessons}
                className={cn(inputClass, 'pr-28')}
                {...register('completedLessons')}
              />
              {parsedLessons && parsedLessons > 0 ? (
                <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs text-ink-subtle">
                  de {parsedLessons} aulas
                </span>
              ) : null}
            </div>
            {errors.completedLessons && (
              <p role="alert" className="text-xs text-destructive">
                {errors.completedLessons.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-3 border-t border-line-soft pt-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-foreground">Capa do curso</span>
              <span className="text-xs text-ink-subtle">Opcional</span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="flex items-center gap-4 rounded-[18px] border-[1.5px] border-dashed border-butter-dashed bg-butter-50 p-4">
              <CourseCover
                title={watchedTitle || 'Novo curso'}
                platform={watchedPlatform}
                coverUrl={activeCoverUrl}
                coverColor={watchedCoverColor}
                variant="square"
                className="size-[68px] rounded-[14px]"
              />

              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="text-sm font-semibold text-foreground">
                  {activeCoverUrl
                    ? 'Capa personalizada selecionada'
                    : 'Usando capa padrão da Mira'}
                </p>
                <p className="text-xs leading-4 text-ink-muted">
                  Envie uma imagem (PNG, JPG ou WebP até 2 MB) se quiser personalizar.
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-white px-3 text-xs font-semibold text-foreground transition-colors hover:bg-sand-100/80"
                  >
                    <Upload className="size-3.5" />
                    {activeCoverUrl ? 'Trocar imagem' : 'Enviar imagem'}
                  </button>

                  {activeCoverUrl && (
                    <button
                      type="button"
                      onClick={handleClearCover}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-danger transition-colors hover:bg-danger-bg/50"
                    >
                      <Trash2 className="size-3.5" />
                      Usar padrão
                    </button>
                  )}
                </div>
              </div>
            </div>

            {coverError && (
              <p className="text-xs text-destructive">{coverError}</p>
            )}

            {!activeCoverUrl && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs text-ink-muted">Cor da capa padrão:</span>
                {COURSE_COVER_THEMES.map((theme) => {
                  const selected = watchedCoverColor === theme.id
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      title={theme.label}
                      aria-label={`Cor ${theme.label}`}
                      onClick={() => setValue('coverColor', theme.id)}
                      style={{ backgroundColor: theme.bg }}
                      className={cn(
                        'size-6 cursor-pointer rounded-full border transition-transform',
                        selected
                          ? 'scale-110 border-foreground ring-2 ring-foreground/25'
                          : 'border-border-strong/60 hover:scale-105',
                      )}
                    />
                  )
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </form>
  )
}
