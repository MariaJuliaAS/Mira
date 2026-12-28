import { useEffect, useState } from 'react'
import type { EmailOtpType } from '@supabase/supabase-js'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import loginBg from '@/assets/login-bg.svg'
import { MiraLogo } from '@/components/MiraLogo'
import { Button } from '@/components/ui/button'
import { supabase } from '@/lib/supabase'
import { clearPendingVerificationEmail } from '../api'
import { useAuth } from '../context/AuthContext'
import { getAuthErrorMessage } from '../errors'

type CallbackStatus = 'verifying' | 'confirmed' | 'error' | 'expired_or_empty'

function readCallbackParams() {
  const searchParams = new URLSearchParams(window.location.search)
  const hashRaw = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash
  const hashParams = new URLSearchParams(hashRaw)

  const errorCode = searchParams.get('error_code') ?? hashParams.get('error_code')
  const error = searchParams.get('error') ?? hashParams.get('error')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type')
  const code = searchParams.get('code')
  const accessToken = hashParams.get('access_token')

  return {
    errorCode,
    error,
    tokenHash,
    type,
    hasAuthParams: Boolean(tokenHash || code || accessToken),
  }
}

export function AuthCallbackPage() {
  const navigate = useNavigate()
  const { session, isLoading } = useAuth()
  const [initialParams] = useState(() => readCallbackParams())
  const [status, setStatus] = useState<CallbackStatus>(() => {
    if (initialParams.error || initialParams.errorCode) return 'error'
    if (!initialParams.hasAuthParams) return 'expired_or_empty'
    return 'verifying'
  })
  const [errorMessage, setErrorMessage] = useState<string | null>(() => {
    if (initialParams.error || initialParams.errorCode) {
      return getAuthErrorMessage({
        code: initialParams.errorCode ?? initialParams.error ?? 'access_denied',
      })
    }
    return null
  })

  useEffect(() => {
    const { tokenHash, type } = initialParams
    if (!tokenHash || !type) return

    let active = true
    supabase.auth
      .verifyOtp({
        token_hash: tokenHash,
        type: type as EmailOtpType,
      })
      .then(({ error: verifyError }) => {
        if (!active) return
        if (verifyError) {
          setStatus('error')
          setErrorMessage(getAuthErrorMessage(verifyError))
        }
      })
      .catch((err) => {
        if (!active) return
        setStatus('error')
        setErrorMessage(getAuthErrorMessage(err))
      })

    return () => {
      active = false
    }
  }, [initialParams])

  useEffect(() => {
    if (!session) return

    clearPendingVerificationEmail()

    const timeout = window.setTimeout(() => {
      navigate('/', { replace: true })
    }, 900)

    return () => window.clearTimeout(timeout)
  }, [session, navigate])

  const effectiveStatus: CallbackStatus = session
    ? 'confirmed'
    : status === 'expired_or_empty' && isLoading
      ? 'verifying'
      : status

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
          aria-label="Verificação de conta"
          className="w-full max-w-112 rounded-2xl border border-line bg-white p-8 shadow-float sm:p-9"
        >
          {effectiveStatus === 'verifying' && (
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-butter-100 text-foreground">
                <Loader2 aria-hidden className="size-5 animate-spin" />
              </div>
              <h1 className="font-heading text-[26px] leading-8 font-extrabold tracking-[-0.03em] text-foreground">
                Confirmando seu e-mail...
              </h1>
              <p className="text-sm leading-6 text-muted-foreground">
                Só um instante enquanto validamos seu acesso.
              </p>
            </div>
          )}

          {effectiveStatus === 'confirmed' && (
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-success-bg text-success-text">
                <CheckCircle2 aria-hidden className="size-5" />
              </div>
              <h1 className="font-heading text-[26px] leading-8 font-extrabold tracking-[-0.03em] text-foreground">
                E-mail confirmado!
              </h1>
              <p className="text-sm leading-6 text-muted-foreground">
                Sua conta está ativa. Redirecionando para a Mira...
              </p>
            </div>
          )}

          {(effectiveStatus === 'error' || effectiveStatus === 'expired_or_empty') && (
            <div className="flex flex-col gap-6">
              <div className="flex size-12 items-center justify-center rounded-full bg-danger-bg text-destructive">
                <AlertCircle aria-hidden className="size-5" />
              </div>

              <div className="flex flex-col gap-2">
                <h1 className="font-heading text-[26px] leading-8 font-extrabold tracking-[-0.03em] text-foreground">
                  Link inválido ou expirado
                </h1>
                <p className="text-sm leading-6 text-muted-foreground">
                  {errorMessage ??
                    'Este link de confirmação pode já ter sido utilizado ou expirado. Você pode solicitar um novo e-mail ou voltar para o login.'}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <Button
                  type="button"
                  onClick={() => navigate('/verificar-email', { replace: true })}
                  className="h-12 w-full cursor-pointer rounded-lg bg-primary text-base font-bold text-foreground hover:bg-butter-600/80"
                >
                  Reenviar e-mail de confirmação
                </Button>
                <Link
                  to="/login"
                  className="flex h-11 w-full items-center justify-center rounded-lg border border-border bg-white text-sm font-semibold text-foreground hover:bg-sand-100"
                >
                  Voltar para o login
                </Link>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
