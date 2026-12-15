import { z } from 'zod'

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Informe seu e-mail')
    .pipe(z.email('Informe um e-mail válido')),
  password: z.string().min(6, 'A senha deve ter ao menos 6 caracteres'),
  remember: z.boolean(),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const PASSWORD_RULES = [
  { id: 'length', label: '8+ caracteres', test: (v: string) => v.length >= 8 },
  { id: 'uppercase', label: 'Letra maiúscula', test: (v: string) => /[A-Z]/.test(v) },
  { id: 'number', label: 'Um número', test: (v: string) => /\d/.test(v) },
  { id: 'special', label: 'Caractere especial', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
] as const

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Informe seu nome completo.')
      .max(120, 'O nome pode ter no máximo 120 caracteres.'),
    email: z
      .string()
      .trim()
      .min(1, 'Esse e-mail parece incompleto. Confira se está certinho.')
      .pipe(z.email('Esse e-mail parece incompleto. Confira se está certinho.')),
    password: z
      .string()
      .refine((v) => PASSWORD_RULES.every((rule) => rule.test(v)), {
        message: 'Complete todos os requisitos da senha.',
      }),
    confirmPassword: z.string().min(1, 'Confirme sua senha.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'As senhas ainda não são iguais.',
  })

export type RegisterFormValues = z.infer<typeof registerSchema>
