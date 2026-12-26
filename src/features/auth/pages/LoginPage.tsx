import loginBg from '@/assets/login-bg.svg'
import { LoginForm } from '../components/LoginForm'
import { MiraLogo } from '../../../components/MiraLogo'

export function LoginPage() {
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

      <main className="relative z-10 my-auto flex flex-col items-start justify-between gap-12 py-10 lg:flex-row lg:items-center lg:gap-16 lg:pr-6">
        <section className="flex max-w-140 flex-col gap-5">
          <h1 className="font-heading text-[40px] leading-[1.06] font-extrabold tracking-[-0.03em] text-foreground sm:text-[52px] lg:text-[64px]">
            Consistência no
            <br />
            estudo.
            <br />
            Desempenho que
            <br />
            se vê.
          </h1>
          <p className="text-base leading-6 text-muted-foreground sm:text-[17px]">
            Um lugar para manter o ritmo, dia após dia.
          </p>
        </section>

        <section
          aria-label="Acesso à conta"
          className="w-full max-w-108 rounded-2xl border border-line bg-white p-8 shadow-float sm:p-9"
        >
          <div className="flex flex-col gap-7">
            <h2 className="font-heading text-[28px] leading-8.5 font-extrabold tracking-[-0.03em] text-foreground">
              Que bom te ver de novo.
            </h2>
            <LoginForm />
          </div>
        </section>
      </main>
    </div>
  )
}
