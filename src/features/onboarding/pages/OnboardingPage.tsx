import { Link } from 'react-router-dom'
import { MiraLogo } from '@/components/MiraLogo'

export function OnboardingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-butter-100 px-6 py-10">
      <div className="flex w-full max-w-md flex-col items-center gap-5 rounded-2xl border border-line bg-white p-8 text-center shadow-float">
        <MiraLogo />
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-2xl font-extrabold tracking-[-0.03em] text-foreground">
            Conta criada com sucesso!
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            A tela de onboarding será construída em breve. Por enquanto, esta rota confirma que seu
            cadastro aconteceu corretamente.
          </p>
        </div>
        <Link
          to="/login"
          className="text-sm font-bold text-foreground underline underline-offset-2"
        >
          Ir para o login
        </Link>
      </div>
    </div>
  )
}
