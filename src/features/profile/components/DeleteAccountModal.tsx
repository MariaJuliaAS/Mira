import { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Modal } from '@/components/ui/modal'
import { useAuth } from '@/features/auth/context/AuthContext'
import { supabase } from '@/lib/supabase'
import { deleteAccount } from '../api'
import {
  deleteAccountSchema,
  type DeleteAccountFormValues,
} from '../schemas'
import type { DeleteAccountModalProps, ProfileSummaryStats } from '../types'
import { formatTotalStudiedLabel } from '../utils'

function formatSessionsImpact(summaryStats: ProfileSummaryStats): string {
  const { totalSessions, totalMinutes } = summaryStats
  if (totalSessions <= 0) {
    return '0 sessões'
  }
  const sessionWord = totalSessions === 1 ? 'sessão' : 'sessões'
  const totalLabel = formatTotalStudiedLabel(totalMinutes)
  return `${totalSessions} ${sessionWord} (${totalLabel})`
}

export function DeleteAccountModal({
  open,
  onClose,
  summaryStats,
}: DeleteAccountModalProps) {
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DeleteAccountFormValues>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { password: '' },
  })

  const handleClose = useCallback(() => {
    if (isSubmitting) return
    reset({ password: '' })
    setSubmitError(null)
    onClose()
  }, [isSubmitting, onClose, reset])

  const onSubmit = async (values: DeleteAccountFormValues) => {
    setSubmitError(null)

    try {
      await deleteAccount(values.password)
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : 'Não foi possível excluir sua conta agora. Tente novamente.'
      setSubmitError(message)
      return
    }

    try {
      await signOut()
    } catch {
      // A sessão pode já ter sido invalidada no servidor após a exclusão; garante limpeza local.
      try {
        await supabase.auth.signOut({ scope: 'local' })
      } catch {
        // Ignora erro caso já não haja sessão local.
      }
    }

    navigate('/login', { replace: true })
  }

  const sessionsImpact = formatSessionsImpact(summaryStats)

  return (
    <Modal
      open={open}
      onClose={handleClose}
      className="max-w-[480px] p-7 sm:p-8"
      ariaLabelledBy="delete-account-modal-title"
    >
      <div className="flex flex-col items-center text-center">
        <div className="flex h-[60px] w-[60px] items-center justify-center rounded-full bg-danger-bg text-danger">
          <AlertTriangle
            className="h-7 w-7"
            strokeWidth={2}
            aria-hidden="true"
          />
        </div>

        <h2
          id="delete-account-modal-title"
          className="mt-5 font-heading text-[28px] leading-[32px] font-extrabold tracking-[-0.03em] text-ink"
        >
          Excluir sua conta?
        </h2>

        <p className="mt-3 text-[15px] leading-[22px] text-ink-muted">
          Essa ação é permanente e não pode ser desfeita. Todos os seus
          objetivos, cursos, atividades e {sessionsImpact} serão removidos
          definitivamente.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 space-y-5"
        noValidate
      >
        <div>
          <label
            htmlFor="delete-account-password"
            className="mb-2 block text-[13px] font-semibold text-ink"
          >
            Digite sua senha para confirmar
          </label>
          <input
            id="delete-account-password"
            type="password"
            autoComplete="current-password"
            placeholder="Sua senha atual"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.password)}
            {...register('password')}
            className={`h-12 w-full rounded-[14px] border bg-white px-4 text-[15px] text-ink placeholder:text-ink-subtle transition-colors focus:outline-none focus:ring-[3px] focus:ring-ink/20 disabled:cursor-not-allowed disabled:opacity-60 ${
              errors.password
                ? 'border-danger'
                : 'border-border focus:border-border-strong'
            }`}
          />
          {errors.password?.message ? (
            <p
              role="alert"
              className="mt-1.5 text-[13px] font-medium text-danger"
            >
              {errors.password.message}
            </p>
          ) : null}
        </div>

        {submitError ? (
          <div
            role="alert"
            className="rounded-[14px] bg-danger-bg px-4 py-3 text-[13px] font-medium text-danger"
          >
            {submitError}
          </div>
        ) : null}

        <div className="flex flex-col gap-3 pt-1">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full bg-primary px-6 text-[15px] font-bold text-primary-foreground transition-colors hover:bg-butter-600 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ink/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Manter minha conta
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full border-[1.5px] border-border bg-white px-6 text-[15px] font-bold text-danger transition-colors hover:border-border-strong hover:bg-danger-bg/40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ink/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting
              ? 'Excluindo conta...'
              : 'Sim, excluir conta permanentemente'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
