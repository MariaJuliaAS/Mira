import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { resendVerificationEmail, savePendingVerificationEmail, signIn } from '../api'
import { AuthApiError } from '../errors'
import { loginSchema, type LoginFormValues } from '../schemas'
import { PasswordInput } from './PasswordInput'

const inputClass =
  'h-12 rounded-lg border-input bg-white px-3.5 text-base text-foreground placeholder:text-ink/50 focus-visible:border-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/18 md:text-base'

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p role="alert" className="text-[13px] text-destructive">{message}</p>
}

interface LoginLocationState {
  accountCreated?: boolean
}

export function LoginForm() {
  const navigate = useNavigate()
  const location = useLocation()
  const locationState = location.state as LoginLocationState | null
  const [formError, setFormError] = useState<string | null>(null)
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null)
  const [isResending, setIsResending] = useState(false)
  const [resendMessage, setResendMessage] = useState<string | null>(null)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [showCreatedBanner, setShowCreatedBanner] = useState(
    Boolean(locationState?.accountCreated),
  )

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [resendCooldown])

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true },
  })

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null)
    setUnconfirmedEmail(null)
    setResendMessage(null)
    setShowCreatedBanner(false)

    try {
      await signIn({
        email: values.email,
        password: values.password,
        remember: values.remember,
      })
      navigate('/', { replace: true })
    } catch (error) {
      if (error instanceof AuthApiError && error.code === 'email_not_confirmed') {
        const trimmedEmail = values.email.trim()
        setUnconfirmedEmail(trimmedEmail)
        savePendingVerificationEmail(trimmedEmail)
      }
      setFormError(
        error instanceof Error
          ? error.message
          : 'Não foi possível entrar agora. Tente novamente.',
      )
    }
  }

  const handleResendConfirmation = async () => {
    if (!unconfirmedEmail || isResending || resendCooldown > 0) return
    setIsResending(true)
    setResendMessage(null)

    try {
      await resendVerificationEmail(unconfirmedEmail)
      setResendCooldown(60)
      setResendMessage('E-mail de confirmação reenviado! Confira sua caixa de entrada.')
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Não foi possível reenviar o e-mail agora. Tente novamente em instantes.',
      )
    } finally {
      setIsResending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      {showCreatedBanner && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-foreground/15 bg-butter-100 px-3.5 py-2.5 text-sm text-foreground"
        >
          <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>Conta criada com sucesso! Faça login para continuar.</span>
        </div>
      )}

      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="email" className="text-sm font-semibold text-foreground">
            E-mail
          </Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="maria.julia@email.com"
            aria-invalid={!!errors.email}
            className={inputClass}
            {...register('email')}
          />
          <FieldError message={errors.email?.message} />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password" className="text-sm font-semibold text-foreground">
            Senha
          </Label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="••••••••••"
            aria-invalid={!!errors.password}
            className={inputClass}
            {...register('password')}
          />
          <FieldError message={errors.password?.message} />
        </div>

        <div className="flex items-center gap-2.5">
          <Controller
            control={control}
            name="remember"
            render={({ field }) => (
              <Checkbox
                id="remember"
                checked={field.value}
                onCheckedChange={field.onChange}
                className="size-5 rounded-[5px] border-input data-checked:border-foreground data-checked:bg-foreground data-checked:text-primary [&_svg]:size-3.5"
              />
            )}
          />
          <Label htmlFor="remember" className="cursor-pointer text-sm font-medium text-foreground">
            Lembrar de mim
          </Label>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {formError && (
          <div
            role="alert"
            className="flex flex-col gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span>{formError}</span>
            </div>
            {unconfirmedEmail && (
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={isResending || resendCooldown > 0}
                className="self-start cursor-pointer text-xs font-bold underline underline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isResending
                  ? 'Reenviando...'
                  : resendCooldown > 0
                    ? `Aguarde ${resendCooldown}s para reenviar`
                    : 'Reenviar e-mail de confirmação'}
              </button>
            )}
          </div>
        )}

        {resendMessage && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-success/30 bg-success-bg px-3.5 py-2.5 text-sm text-success-text"
          >
            <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span>{resendMessage}</span>
          </div>
        )}

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full cursor-pointer rounded-lg bg-primary text-base font-bold text-foreground hover:bg-butter-600/80"
        >
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </Button>

        <p className="text-sm text-muted-foreground">
          Primeira vez por aqui?{' '}
          <Link to="/signup" className="font-bold text-foreground underline underline-offset-2">
            Criar minha conta
          </Link>
        </p>
      </div>
    </form>
  )
}
