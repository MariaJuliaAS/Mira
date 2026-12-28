import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { signUp } from '../api'
import { registerSchema, type RegisterFormValues } from '../schemas'
import { PasswordInput } from './PasswordInput'
import { PasswordStrength } from './PasswordStrength'

const inputClass =
  'h-11 rounded-lg border-input bg-white px-3.5 text-base text-foreground placeholder:text-ink/50 focus-visible:border-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/18 aria-invalid:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive/20 md:text-base'

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p role="alert" className="text-xs leading-4 text-destructive">{message}</p>
}

export function RegisterForm() {
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  const passwordValue = watch('password')

  const onSubmit = async (values: RegisterFormValues) => {
    setFormError(null)
    try {
      const result = await signUp({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      })
      if (result.needsEmailConfirmation) {
        navigate('/verificar-email', { replace: true, state: { email: result.email } })
      } else {
        navigate('/login', { replace: true, state: { accountCreated: true } })
      }
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Não foi possível criar sua conta agora. Tente novamente.',
      )
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-3.5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="fullName" className="text-sm font-semibold text-foreground">
            Nome completo
          </Label>
          <div className="relative">
            <Input
              id="fullName"
              type="text"
              autoComplete="name"
              placeholder="Maria Júlia Andrade"
              aria-invalid={!!errors.fullName}
              className={cn(inputClass, errors.fullName && 'pr-10')}
              {...register('fullName')}
            />
            {errors.fullName && (
              <AlertCircle
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-3.5 size-4.5 -translate-y-1/2 text-destructive"
              />
            )}
          </div>
          <FieldError message={errors.fullName?.message} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email" className="text-sm font-semibold text-foreground">
            E-mail
          </Label>
          <div className="relative">
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="maria.julia@email.com"
              aria-invalid={!!errors.email}
              className={cn(inputClass, errors.email && 'pr-10')}
              {...register('email')}
            />
            {errors.email && (
              <AlertCircle
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-3.5 size-4.5 -translate-y-1/2 text-destructive"
              />
            )}
          </div>
          <FieldError message={errors.email?.message} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password" className="text-sm font-semibold text-foreground">
            Senha
          </Label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="••••••••••"
            aria-invalid={!!errors.password}
            className={inputClass}
            {...register('password')}
          />
          <PasswordStrength password={passwordValue} />
          <FieldError message={errors.password?.message} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="confirmPassword" className="text-sm font-semibold text-foreground">
            Confirmar senha
          </Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              aria-invalid={!!errors.confirmPassword}
              className={cn(
                inputClass,
                'text-[18px] tracking-[0.18em]',
                errors.confirmPassword && 'pr-10',
              )}
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && (
              <AlertCircle
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-3.5 size-4.5 -translate-y-1/2 text-destructive"
              />
            )}
          </div>
          <FieldError message={errors.confirmPassword?.message} />
        </div>
      </div>

      <div className="flex flex-col gap-3.5">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
          >
            <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 w-full cursor-pointer rounded-lg bg-primary text-base font-bold text-foreground hover:bg-butter-600/80"
        >
          {isSubmitting ? 'Criando conta...' : 'Criar conta'}
        </Button>

        <p className="text-sm text-muted-foreground">
          Já tem uma conta?{' '}
          <Link to="/login" className="font-bold text-foreground underline underline-offset-2">
            Voltar para o login
          </Link>
        </p>
      </div>
    </form>
  )
}
