# S0: Motor Procedural de Áudio Ambiente (Web Audio API)

## Goal
Criar os tipos e o motor procedural de áudio ambiente (`Lo-fi` e `Ruído marrom`) via Web Audio API nativa, sem dependências externas, pronto para ser consumido pelo hook da sessão.

## Rules covered
- `R1` (três modos mutuamente exclusivos: `none`, `lofi`, `brown_noise`)
- `R7` (fluxo contínuo em loop para Lo-fi e Ruído marrom próprios da Mira, sem faixas ou serviços externos)

## Owns
- `src/features/sessions/audio/types.ts` — define `AmbientAudioMode`, `SessionAudioLifecycle`, `AmbientAudioStatus`, `AmbientAudioEngine` e `SessionAmbientAudioController`.
- `src/features/sessions/audio/ambientAudioEngine.ts` — implementa `createAmbientAudioEngine(): AmbientAudioEngine` com Web Audio API.

## Must not touch
- `package.json`, `package-lock.json`
- `src/features/sessions/api.ts`, `src/features/sessions/types.ts`, `src/features/sessions/pages/StudySessionTimerPage.tsx`
- Qualquer arquivo fora de `src/features/sessions/audio/`

## In scope / Out of scope
- **In scope:** criação segura de `AudioContext`, `unlock()`, `start(mode, volume)`, `stop()`, `setVolume(volume)`, `dispose()`, síntese de ruído marrom contínuo, síntese de Lo-fi contínuo (~72 BPM), tratamento de ausência de `AudioContext` ou bloqueio de autoplay com erro amigável em pt-BR.
- **Out of scope:** estado React, componentes de UI, persistência em storage/banco.

## Depends on
- —

## Parallel group
- `blocking`

## Contracts it uses or exposes
Expõe em `src/features/sessions/audio/types.ts`:
```ts
export type AmbientAudioMode = 'none' | 'lofi' | 'brown_noise'
export type SessionAudioLifecycle = 'ready' | 'in_progress' | 'paused' | 'ended'
export type AmbientAudioStatus =
  | 'inactive'
  | 'armed'
  | 'playing'
  | 'paused_by_session'
  | 'muted'
  | 'error'

export interface AmbientAudioEngine {
  unlock: () => Promise<void>
  start: (mode: Exclude<AmbientAudioMode, 'none'>, volume: number) => Promise<void>
  stop: () => void
  setVolume: (volume: number) => void
  dispose: () => void
}
```
- `setVolume` e `start` devem clampar `volume` entre `0` e `1` (`0.5` fallback se não finito).
- `stop()` deve encerrar osciladores/buffers/timers ativos com rampa curta no `GainNode` para evitar cliques.
- `dispose()` deve chamar `stop()` e fechar o `AudioContext` com segurança.

## Acceptance criteria
- Nenhum critério de UI direto; validado por `npx eslint src/features/sessions` (0 erros) e `npm run build` verdes, desbloqueando `S1`.

## Definition of done
- `npx eslint src/features/sessions` sem erros.
- `npm run build` (`tsc -b && vite build`) verde.
- Nenhum arquivo alterado fora de `Owns`.
