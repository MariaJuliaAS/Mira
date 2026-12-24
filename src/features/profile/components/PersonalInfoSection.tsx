import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { updatePersonalInfo } from '../api'
import {
  personalInfoSchema,
  type PersonalInfoFormValues,
} from '../schemas'
import type { PersonalInfoSectionProps } from '../types'
import { getTimezoneOptions } from '../utils'

type FeedbackState =
  | { type: 'success'; message: string }
  | { type: 'error'; message: string }
  | null

export function PersonalInfoSection({
  profile,
  email,
  onProfileUpdated,
}: PersonalInfoSectionProps) {
  const [feedback, setFeedback] = useState<FeedbackState>(null)

  const timezoneOptions = useMemo(
    () => getTimezoneOptions(profile.timezone),
    [profile.timezone],
  )

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PersonalInfoFormValues>({
    resolver: zodResolver(personalInfoSchema),
    values: {
      fullName: profile.full_name,
      timezone: profile.timezone || 'America/Sao_Paulo',
    },
    resetOptions: {
      keepDirtyValues: true,
    },
  })

  const onSubmit = async (values: PersonalInfoFormValues) => {
    setFeedback(null)
    try {
      const updated = await updatePersonalInfo(profile.id, {
        fullName: values.fullName,
        timezone: values.timezone,
      })
      reset({
        fullName: updated.full_name,
        timezone: updated.timezone,
      })
      await onProfileUpdated()
      setFeedback({
        type: 'success',
        message: 'Informações pessoais salvas com sucesso.',
      })
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Não foi possível salvar suas informações pessoais.',
      })
    }
  }

  return (
    <section
      aria-labelledby="personal-info-heading"
      className="grid grid-cols-1 gap-6 border-b border-line pb-9 lg:grid-cols-[280px_1fr] lg:gap-12"
    >
      <div>
        <h2
          id="personal-info-heading"
          className="font-heading text-[24px] leading-[30px] font-extrabold tracking-[-0.03em] text-ink"
        >
          Informações pessoais
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
          Mantenha seu nome e fuso horário atualizados para acompanhar seus
          estudos no horário certo.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="max-w-xl space-y-5"
      >
        <div>
          <label
            htmlFor="profile-full-name"
            className="block text-sm font-semibold text-ink"
          >
            Nome completo
          </label>
          <input
            id="profile-full-name"
            type="text"
            autoComplete="name"
            aria-invalid={errors.fullName ? 'true' : 'false'}
            className="mt-1.5 h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:border-border-strong focus:outline-none focus:ring-[3px] focus:ring-ink/18"
            {...register('fullName')}
          />
          {errors.fullName && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="block text-sm font-semibold text-ink"
          >
            E-mail
          </label>
          <input
            id="profile-email"
            type="email"
            value={email}
            disabled
            readOnly
            aria-readonly="true"
            className="mt-1.5 h-11 w-full cursor-not-allowed rounded-xl border border-line bg-sand-100/70 px-3.5 text-sm text-ink-muted"
          />
          <p className="mt-1.5 text-xs text-ink-subtle">
            O e-mail cadastrado na conta é usado para acesso e não pode ser
            alterado por aqui.
          </p>
        </div>

        <div>
          <label
            htmlFor="profile-timezone"
            className="block text-sm font-semibold text-ink"
          >
            Fuso horário
          </label>
          <select
            id="profile-timezone"
            aria-invalid={errors.timezone ? 'true' : 'false'}
            className="mt-1.5 h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm text-ink transition-colors focus:border-border-strong focus:outline-none focus:ring-[3px] focus:ring-ink/18"
            {...register('timezone')}
          >
            {timezoneOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.timezone && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
              {errors.timezone.message}
            </p>
          )}
        </div>

        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={
              feedback.type === 'success'
                ? 'flex items-center gap-2 rounded-xl border border-success/25 bg-success-bg px-3.5 py-2.5 text-xs font-medium text-success-text'
                : 'flex items-center gap-2 rounded-xl border border-danger/20 bg-danger-bg px-3.5 py-2.5 text-xs font-medium text-danger'
            }
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-butter-500 px-6 text-sm font-bold text-ink transition-colors hover:bg-butter-600 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ink/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting && (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            )}
            {isSubmitting ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </div>
      </form>
    </section>
  )
}
