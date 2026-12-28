import type { AuthError } from '@supabase/supabase-js'

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos. Confira os dados e tente novamente.',
  email_not_confirmed:
    'Seu e-mail ainda não foi confirmado. Confira sua caixa de entrada ou reenvie o link de confirmação.',
  otp_expired: 'Este link de confirmação expirou. Solicite um novo e-mail de verificação.',
  otp_disabled: 'A verificação por e-mail não está disponível no momento.',
  access_denied:
    'Não foi possível confirmar seu e-mail com este link. Solicite um novo e-mail de verificação.',
  user_banned: 'Esta conta está temporariamente suspensa.',
  user_already_exists: 'Já existe uma conta cadastrada com este e-mail.',
  email_exists: 'Já existe uma conta cadastrada com este e-mail.',
  weak_password: 'A senha é muito fraca. Use ao menos 8 caracteres com letras e números.',
  email_address_invalid: 'Esse e-mail não parece válido. Verifique se digitou corretamente.',
  over_request_rate_limit:
    'Muitas tentativas seguidas. Aguarde alguns instantes antes de tentar novamente.',
  over_email_send_rate_limit:
    'Muitas tentativas seguidas. Aguarde alguns instantes antes de tentar novamente.',
  validation_failed: 'Alguns dados informados são inválidos. Confira os campos e tente novamente.',
}

export class AuthApiError extends Error {
  readonly code?: string

  constructor(message: string, code?: string) {
    super(message)
    this.name = 'AuthApiError'
    this.code = code
  }
}

export function getAuthErrorCode(error: unknown): string | undefined {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code?: unknown }).code
    return typeof code === 'string' ? code : undefined
  }
  return undefined
}

export function getAuthErrorMessage(error: unknown): string {
  if (error && typeof error === 'object') {
    const authError = error as Partial<AuthError>
    if (authError.code && authError.code in AUTH_ERROR_MESSAGES) {
      return AUTH_ERROR_MESSAGES[authError.code]
    }
    if (authError.message === 'Failed to fetch') {
      return 'Não foi possível conectar ao servidor. Verifique sua conexão com a internet.'
    }
  }

  return 'Não foi possível concluir a operação agora. Tente novamente em instantes.'
}

export function createAuthApiError(error: unknown): AuthApiError {
  return new AuthApiError(getAuthErrorMessage(error), getAuthErrorCode(error))
}
