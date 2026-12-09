import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { loginSchema, type LoginFormValues } from '../schemas'
import { PasswordInput } from './PasswordInput'

const inputClass =
  'h-12 rounded-lg border-input bg-white px-3.5 text-base text-foreground placeholder:text-ink/50 focus-visible:border-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/18 md:text-base'

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-[13px] text-destructive">{message}</p>
}

export function LoginForm() {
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
    // TODO: integrar com Supabase (features/auth/api.ts)
    console.log(values)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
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
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full cursor-pointer rounded-lg bg-primary text-base font-bold text-foreground hover:bg-butter-600/80"
        >
          Entrar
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
