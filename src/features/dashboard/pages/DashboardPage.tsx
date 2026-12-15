import { MiraLogo } from '@/components/MiraLogo'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth/context/AuthContext'

export function DashboardPage() {
  const { profile, signOut } = useAuth()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-butter-100 px-6 py-10">
      <div className="flex w-full max-w-md flex-col items-center gap-5 rounded-2xl border border-line bg-white p-8 text-center shadow-float">
        <MiraLogo />
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-2xl font-extrabold tracking-[-0.03em] text-foreground">
            Olá, {profile?.full_name ?? 'estudante'}!
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            Esta é a tela provisória do Dashboard (construído na Fase 7). Você está em uma rota
            privada protegida por autenticação.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => void signOut()}
          className="h-10 cursor-pointer rounded-lg bg-primary px-6 font-bold text-foreground hover:bg-butter-600/80"
        >
          Sair
        </Button>
      </div>
    </div>
  )
}
