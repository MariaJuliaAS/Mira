# Plan: Áudio Ambiente na Sessão de Estudo

> Written by `prj-design`, approved by the user, then updated by `prj-builder` (status, deviations).
> Status: `done` · PRD: `prd.md` · Date: 2026-12-24

## Goal

Adicionar um controle de áudio ambiente exclusivo na tela `/sessoes/nova` para que o estudante escolha entre **Sem som**, **Lo-fi** e **Ruído marrom**, com a menor mudança possível: um motor procedural local via Web Audio API (sem novas dependências), um hook dedicado de ciclo de vida e um componente visual discreto integrado a `StudySessionTimerPage`.

## Knowledge read

| KB file | Claim used | Checked in code |
|---|---|---|
| `knowledge/architecture/exports.md § UI routes` | `/sessoes/nova` renderiza `StudySessionTimerPage` protegida por `PrivateRoute` | yes: `src/app/router.tsx:41-47` |
| `knowledge/architecture/data.md § StudySession` | Sessão tem estados `in_progress`, `paused`, `completed` (sem campos de áudio) | yes: `src/features/sessions/types.ts:6`, `src/features/sessions/pages/StudySessionTimerPage.tsx:249-330` |
| `knowledge/architecture/dependencies.md` | Sem dependências de áudio no projeto | yes: `package.json:12-30` e `git grep -n --untracked "AudioContext\|<audio" -- src/` (0 hits) |

## Premises checked

| Premise | How checked | Result | Deviation |
|---|---|---|---|
| Runtime Node / npm | `node -v; npm -v` | holds: Node v22.14.0, npm 10.9.2 | none |
| Stack React/Vite/Tailwind/TS | leitura de `package.json` | holds: React 19.3.1, Vite 8.4.0, TS ~6.0.3, Tailwind 4.3.5, `lucide-react` 1.88.0 | none |
| Build atual do projeto | `npm run build` (`tsc -b && vite build`) | holds: ✓ built in 1.60s | none |
| Lint do módulo de sessões e regras ESLint | `npm run lint` e `npx eslint src/features/sessions` | holds para `src/features/sessions` (0 erros); 3 erros pré-existentes fora do escopo em `button.tsx` e `AuthContext.tsx`; regras `react-hooks/set-state-in-effect` e `react-refresh/only-export-components` ativas | Derivar `status` no render em vez de sincronizar com `setState` dentro de `useEffect`; manter tipos/funções fora de arquivos `.tsx` de componentes |
| Assets de áudio em `public/` | `Get-ChildItem -Recurse public` | false: `public/` contém apenas `favicon.svg` e `icons.svg` (sem arquivos de áudio) | Motivou `adr/001-procedural-web-audio-engine.md` (síntese procedural via Web Audio API sem binários externos) |
| Transição de finalização em `StudySessionTimerPage` | leitura de `StudySessionTimerPage.tsx:249-290` | holds: clicar em Finalizar define `finalizingSnapshot` e renderiza `SessionFinalizeView` sem desmontar a rota | Tratar `finalizingSnapshot !== null` como `sessionLifecycle = 'ended'` e chamar `audio.reset()` no `handleFinish` |

**Cannot verify here:** Reprodução audível real em alto-falantes físicos e políticas específicas de autoplay de cada navegador (Chrome/Safari/Firefox). Consequência: `AC-01`..`AC-06` validam o estado do motor e da UI no navegador real via Playwright, e a audição qualitativa final fica como verificação manual do usuário.

## Design

### Shapes considered

| | Shape A (Escolhido) | Shape B | Shape C |
|---|---|---|---|
| Idea | Motor Web Audio puro (`audio/ambientAudioEngine.ts`) + hook `useSessionAmbientAudio.ts` + componente `SessionAudioControls.tsx` + integração mínima em `StudySessionTimerPage.tsx` | Tudo inline em `StudySessionTimerPage.tsx` (que já possui 723 linhas) | Context global em `Providers.tsx` + player persistente no `AppLayout` |
| State owners | Engine é dona do `AudioContext`/nós; hook é dono do estado de sessão de áudio; `StudySessionTimerPage` apenas passa `sessionLifecycle` | `StudySessionTimerPage` acumula cronômetro, API, lookup e áudio | Context global sobrevive fora de `/sessoes/nova` |
| Cost | Baixo; isolamento total do cronômetro e fácil testabilidade | Alto acoplamento em arquivo já grande | Viola R8 (áudio deve parar ao sair de `/sessoes/nova`) |

**Chosen:** Shape A, pelos princípios **P1** (menor mudança que atinge o objetivo), **P2** (formato dos dados e contrato antes da lógica) e **P6** (separação clara de responsabilidades: cronômetro vs. áudio).

### Core types and contract

- `src/features/sessions/audio/types.ts`:
  - `AmbientAudioMode = 'none' | 'lofi' | 'brown_noise'`
  - `SessionAudioLifecycle = 'ready' | 'in_progress' | 'paused' | 'ended'`
  - `AmbientAudioStatus = 'inactive' | 'armed' | 'playing' | 'paused_by_session' | 'muted' | 'error'`
  - `AmbientAudioEngine`: `{ unlock(): Promise<void>; start(mode: Exclude<AmbientAudioMode, 'none'>, volume: number): Promise<void>; stop(): void; setVolume(volume: number): void; dispose(): void }`
  - `SessionAmbientAudioController`: `{ mode, volume, isMuted, status, error, selectMode, setVolume, toggleMute, retry, reset }`
- Mapeamento das regras de negócio:
  - `R1, R7` → `src/features/sessions/audio/ambientAudioEngine.ts` e `src/features/sessions/audio/types.ts`
  - `R2` → `src/features/sessions/pages/StudySessionTimerPage.tsx` (único ponto de renderização)
  - `R3, R4, R5, R6, R8` → `src/features/sessions/hooks/useSessionAmbientAudio.ts` e `src/features/sessions/pages/StudySessionTimerPage.tsx`
  - `R9` → `src/features/sessions/api.ts` (não alterado; nenhuma coluna ou payload de áudio é enviado)

### Boundaries

- Volume clampado na fronteira (`Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0.5))`) em `useSessionAmbientAudio.ts` e `ambientAudioEngine.ts` (**P3**).
- Disponibilidade da Web Audio API (`window.AudioContext || webkitAudioContext`) e rejeições de `audioContext.resume()` capturadas na fronteira de `ambientAudioEngine.ts`, convertidas em mensagem amigável em pt-BR sem lançar exceções não tratadas para o cronômetro (**P3**).

## Decisions

| ID | Decision | Contested | Settled by | Outcome |
|---|---|---|---|---|
| D1 | Origem e reprodução do áudio Lo-fi e Ruído marrom | yes | `plan` (ADR-001) | Opção A: motor unificado procedural via Web Audio API (`adr/001-procedural-web-audio-engine.md`) |
| D2 | Arquitetura de estado e ciclo de vida em `/sessoes/nova` | no | `plan` | Shape A: engine pura + hook `useSessionAmbientAudio` com `status` derivado + componente `SessionAudioControls` |
| D3 | Desbloqueio de autoplay do navegador | no | `plan` | Chamar `engine.unlock()` nos gestos do usuário (`selectMode`, `handleStartSession`, `handleResume`, `retry`) antes de iniciar/retomar |
| D4 | Posicionamento e visual do controle de áudio em `/sessoes/nova` | no | `plan` (observação do usuário) | Ultra-minimalista no canto superior ou inferior da tela, sem bordas nem fundos de container, exibindo apenas os próprios controles |

## Acceptance criteria

| ID | Covers | Scenario | Pass when (visible on screen) |
|---|---|---|---|
| AC-01 | R1, R2, R3 | Abrir `/sessoes/nova` no estado pronto para iniciar | Controle de áudio visível exclusivamente em `/sessoes/nova`, com **Sem som** selecionado e volume em **50%**; nenhuma outra rota exibe controles de áudio |
| AC-02 | R4 | Selecionar **Lo-fi** ou **Ruído marrom** antes de clicar em "Iniciar sessão" e depois iniciar | Antes de iniciar, exibe estado armado (sem tocar); ao clicar em "Iniciar sessão", entra em reprodução contínua |
| AC-03 | R1, R5 | Durante sessão `in_progress`, alternar entre **Lo-fi**, **Ruído marrom** e **Sem som**, ajustar volume (0–100%) e mutar/desmutar | Opções mutuamente exclusivas, volume/mute respondem imediatamente e o cronômetro continua contando sem pausas ou resets |
| AC-04 | R6 | Com som ativo, clicar em **Pausar** e depois em **Retomar**; em seguida clicar em **Finalizar** | Em `paused`, áudio pausa automaticamente; ao retomar, volta a tocar; ao finalizar (`SessionFinalizeView`), áudio encerra |
| AC-05 | R8, R9 | Durante sessão ativa com som, sair para `/sessoes` e voltar para `/sessoes/nova` (ou recarregar) | Ao sair/recarregar, áudio para; ao retornar à sessão ativa, controle volta em **Sem som** (50%) e nenhum dado de áudio aparece em `/sessoes` |
| AC-06 | R5 | Simular falha/bloqueio da Web Audio API ao tentar reproduzir | Cronômetro segue funcionando normalmente; área de áudio exibe mensagem discreta em pt-BR com ação de **Tentar novamente** e opção de seguir em **Sem som** |

## Slices

| ID | Goal | Owns (files/folders) | Depends on | Group | ACs | Status |
|---|---|---|---|---|---|---|
| S0 | Criar tipos e motor procedural Web Audio API (Lo-fi e Ruído marrom) | `src/features/sessions/audio/types.ts`, `src/features/sessions/audio/ambientAudioEngine.ts` | — | blocking | — | done |
| S1 | Criar hook de ciclo de vida, componente visual Mira e integrar em `/sessoes/nova` | `src/features/sessions/hooks/useSessionAmbientAudio.ts`, `src/features/sessions/components/SessionAudioControls.tsx`, `src/features/sessions/pages/StudySessionTimerPage.tsx` | S0 | A | AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | done |

### Shared resources

| Resource | Owner | Rule for others |
|---|---|---|
| `package.json` / `package-lock.json` | nenhum (sem novas dependências) | Reportar se precisar de pacote |
| `src/types/database.ts` / `src/features/sessions/api.ts` | protegido (R9) | Não alterar; áudio não é persistido no banco |

## Approval

- [x] Approved by the user on 2026-12-24 (com diretriz de UI minimalista sem bordas/fundos no canto superior ou inferior)

## Deviation log

| Date | Slice | Plan said | Reality | Decision | Carried back to |
|---|---|---|---|---|---|
| 2026-12-24 | S0 | Lo-fi sintetizado localmente via Web Audio API (ADR-001) | Usuário testou e considerou o Lo-fi procedural desconfortável/repetitivo, optando por YouTube | Criado `youtubeLofiPlayer.ts` com YouTube IFrame API oculta para Lo-fi, mantendo Ruído marrom em Web Audio API (ADR-002) | `prd.md` (`R7`), `adr/002-youtube-iframe-lofi-hybrid-engine.md` |
| 2026-12-24 | S0 | YouTube IFrame API oculta para Lo-fi | YouTube bloqueou reprodução em `localhost` com erro de embed (Error 150/153) | Substituído `youtubeLofiPlayer.ts` por `lofiStreamPlayer.ts` usando streams HTTPS diretos 24/7 de Chillhop/Lo-fi via HTML5 `<audio>` | `prd.md` (`R7`), `adr/002-youtube-iframe-lofi-hybrid-engine.md` |
| 2026-12-25 | S0 | Streams de rádios de terceiros (FluxFM/SomaFM) | Rádios de terceiros não cobrem uso comercial em SaaS | Baixadas 4 faixas CC0 1.0 Universal de `btahir/open-lofi` em `public/audio/lofi/` e atualizado `lofiStreamPlayer.ts` para playlist contínua local | `prd.md` (`R7`), `adr/002-youtube-iframe-lofi-hybrid-engine.md` |
| 2026-12-25 | S1 | Áudio pausava junto com a sessão e parava ao sair de `/sessoes/nova` | Usuário solicitou que pausar/sair do foco não interrompa a música e que haja uma caixinha flutuante no canto inferior direito | Movido estado do áudio para `SessionAmbientAudioProvider` em `Providers.tsx` e criado `FloatingAudioControls.tsx` no `AppLayout.tsx` | `prd.md` (`R2`, `R6`, `R8`) |
