import loginBg from '@/assets/login-bg.svg'
import { MiraLogo } from '@/components/MiraLogo'
import { RegisterForm } from '../components/RegisterForm'

export function RegisterPage() {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-butter-100 px-6 py-6 sm:px-10 lg:h-screen lg:px-14 lg:py-6">
      <img
        src={loginBg}
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full object-cover object-bottom select-none dark:opacity-30"
      />

      <header className="relative z-10 shrink-0">
        <MiraLogo />
      </header>

      <main className="relative z-10 my-auto flex flex-col items-start justify-between gap-10 py-6 lg:flex-row lg:items-center lg:gap-16 lg:py-0 lg:pr-6">
        <section className="flex max-w-140 flex-col gap-5">
          <h1 className="font-heading text-[40px] leading-[1.06] font-extrabold tracking-[-0.03em] text-foreground sm:text-[52px] lg:text-[64px]">
            Comece hoje.
            <br />
            Continue amanhã.
          </h1>
          <p className="text-base leading-6 text-muted-foreground sm:text-[17px]">
            Consistência no estudo, desempenho que se vê.
          </p>
        </section>

        <section
          aria-label="Criar conta"
          className="w-full max-w-108 rounded-2xl border border-line bg-white p-6 shadow-float sm:p-7"
        >
          <div className="flex flex-col gap-5">
            <h2 className="font-heading text-[26px] leading-8 font-extrabold tracking-[-0.03em] text-foreground">
              Crie sua conta
            </h2>
            <RegisterForm />
          </div>
        </section>
      </main>
    </div>
  )
}
