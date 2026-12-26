import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Mail } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import loginBg from '@/assets/login-bg.svg'
import { MiraLogo } from '@/components/MiraLogo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  getPendingVerificationEmail,
  resendVerificationEmail,
  savePendingVerificationEmail,
} from '../api'

const RESEND_COOLDOWN_SECONDS = 60

interface VerifyEmailLocationState {
  email?: string
}

export function VerifyEmailPage() {
  const location = useLocation()
  const locationState = location.state as VerifyEmailLocationState | null
  const initialEmail = locationState?.email ?? getPendingVerificationEmail() ?? ''

  const [email, setEmail] = useState(initialEmail)
  const [isEditingEmail, setIsEditingEmail] = useState(!initialEmail)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [cooldown])

  const handleResend = async (event?: React.FormEvent) => {
    event?.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) {
      setErrorMessage('Informe o e-mail usado no cadastro para reenviar a confirmação.')
      return
    }

    setErrorMessage(null)
    setStatusMessage(null)
    setIsSubmitting(true)

    try {
      await resendVerificationEmail(trimmed)
      savePendingVerificationEmail(trimmed)
      setIsEditingEmail(false)
      setCooldown(RESEND_COOLDOWN_SECONDS)
      setStatusMessage('E-mail reenviado! Confira sua caixa de entrada.')
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível reenviar o e-mail agora. Tente novamente em instantes.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-butter-100 px-6 py-8 sm:px-10 lg:px-14 lg:py-10">
      <img
        src={loginBg}
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full object-cover object-bottom select-none dark:opacity-30"
      />

      <header className="relative z-10">
        <MiraLogo />
      </header>

      <main className="relative z-10 my-auto flex items-center justify-center py-10">
        <section
          aria-label="Confirmação de e-mail"
          className="w-full max-w-112 rounded-2xl border border-line bg-white p-8 shadow-float sm:p-9"
        >
          <div className="flex flex-col gap-6">
            <div className="flex size-12 items-center justify-center rounded-full bg-butter-100 text-foreground">
              <Mail aria-hidden className="size-5" />
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="font-heading text-[28px] leading-8.5 font-extrabold tracking-[-0.03em] text-foreground">
                Confirme seu e-mail
              </h1>
              {!isEditingEmail && email ? (
                <p className="text-sm leading-6 text-muted-foreground">
                  Enviamos um link de confirmação para{' '}
                  <strong className="font-semibold text-foreground">{email}</strong>. Abra sua
                  caixa de entrada e clique no link para ativar sua conta.
                </p>
              ) : (
                <p className="text-sm leading-6 text-muted-foreground">
                  Informe seu e-mail abaixo para receber um novo link de confirmação.
                </p>
              )}
            </div>

            {!isEditingEmail && email && (
              <p className="rounded-lg bg-sand-100 px-3.5 py-2.5 text-xs leading-5 text-muted-foreground">
                Não encontrou? Confira a pasta de Spam ou Lixo eletrônico.{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingEmail(true)
                    setStatusMessage(null)
                    setErrorMessage(null)
                  }}
                  className="cursor-pointer font-semibold text-foreground underline underline-offset-2"
                >
                  Usar outro e-mail
                </button>
              </p>
            )}

            <form onSubmit={handleResend} noValidate className="flex flex-col gap-4">
              {isEditingEmail && (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="verify-email" className="text-sm font-semibold text-foreground">
                    E-mail
                  </Label>
                  <Input
                    id="verify-email"
                    type="email"
                    autoComplete="email"
                    placeholder="maria.julia@email.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="h-12 rounded-lg border-input bg-white px-3.5 text-base text-foreground placeholder:text-ink/50 focus-visible:border-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/18 md:text-base"
                  />
                </div>
              )}

              {statusMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-lg border border-success/30 bg-success-bg px-3.5 py-2.5 text-sm text-success-text"
                >
                  <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
                >
                  <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={isSubmitting || cooldown > 0}
                className="h-12 w-full cursor-pointer rounded-lg bg-primary text-base font-bold text-foreground hover:bg-butter-600/80 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? 'Reenviando...'
                  : cooldown > 0
                    ? `Aguarde ${cooldown}s para reenviar`
                    : 'Reenviar e-mail de confirmação'}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
              <Link to="/login" className="font-bold text-foreground underline underline-offset-2">
                Voltar para o login
              </Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
