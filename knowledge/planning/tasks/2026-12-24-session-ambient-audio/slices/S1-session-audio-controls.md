# S1: Hook de Ciclo de Vida, Controles Visuais e Integração em `/sessoes/nova`

## Goal
Integrar o controle de áudio ambiente (**Sem som**, **Lo-fi**, **Ruído marrom**, volume 0–100% e mutar/desmutar) exclusivamente na página `/sessoes/nova`, sincronizado com os estados da sessão.

## Rules covered
- `R1`, `R2`, `R3`, `R4`, `R5`, `R6`, `R7`, `R8`, `R9`

## Owns
- `src/features/sessions/hooks/useSessionAmbientAudio.ts` — gerencia `mode` (padrão `'none'`), `volume` (padrão `0.5`), `isMuted`, `error`, `status` derivado e sincronização com `sessionLifecycle`, além de `dispose()` no unmount.
- `src/features/sessions/components/SessionAudioControls.tsx` — UI ultra-minimalista seguindo `.agents/skills/mira-design/SKILL.md`, **sem bordas nem fundos de card/container**, exibindo apenas os próprios controles discretos (ícones/rótulos sutis para **Sem som**, **Lo-fi** e **Ruído marrom** com `--ink` ativo e `--ink-muted`/`--ink-subtle` inativo, ícones `lucide-react`: `VolumeX`, `Music`, `Waves`, `Volume2`, `RotateCcw`, slider compacto de volume/mute exibido apenas quando um som está selecionado e feedback discreto de erro).
- `src/features/sessions/pages/StudySessionTimerPage.tsx` — instancia `useSessionAmbientAudio`, chama `unlock()` nos gestos de iniciar/retomar, `reset()` ao finalizar e posiciona `SessionAudioControls` no canto superior (header) ou canto inferior da tela `/sessoes/nova` nos estados pronta, em andamento e pausada.

## Must not touch
- `src/features/sessions/api.ts`, `src/features/sessions/types.ts`, `src/types/database.ts`
- `src/app/router.tsx`, `src/app/layouts/AppLayout.tsx`, `src/features/sessions/components/SessionFinalizeView.tsx`
- Qualquer outra rota ou feature

## In scope / Out of scope
- **In scope:** seleção de áudio na tela `/sessoes/nova`, controle de volume/mute, pausa/retomada automática com a sessão, encerramento ao finalizar/sair/recarregar, mensagem discreta de erro com "Tentar novamente" e "Seguir sem som".
- **Out of scope:** persistência de preferência entre sessões, player global fora de `/sessoes/nova`, histórico/relatórios.

## Depends on
- `S0`

## Parallel group
- `A`

## Contracts it uses or exposes
- Consome `createAmbientAudioEngine` e tipos de `src/features/sessions/audio/`.
- **Diretriz visual do usuário (`D4`):** layout ultra-minimalista no canto superior ou inferior da tela, sem bordas nem fundos de container, apenas os controles essenciais.
- **Regra ESLint:** derivar `AmbientAudioStatus` durante o render em `useSessionAmbientAudio.ts` (evitar `setState` síncrono dentro de `useEffect`); manter apenas componentes exportados em `SessionAudioControls.tsx`.

## Acceptance criteria
- `AC-01` (R1, R2, R3): Abrir `/sessoes/nova` exibe **Sem som** selecionado e volume em **50%**; nenhuma outra rota exibe controles de áudio.
- `AC-02` (R4): Selecionar **Lo-fi** ou **Ruído marrom** antes de iniciar mantém estado armado (silêncio) e inicia reprodução ao clicar em "Iniciar sessão".
- `AC-03` (R1, R5): Durante `in_progress`, trocar modo, ajustar volume (0–100%) e mutar/desmutar funciona sem interromper o cronômetro.
- `AC-04` (R6): Pausar a sessão pausa o áudio; retomar volta a tocar; finalizar encerra o áudio.
- `AC-05` (R8, R9): Sair de `/sessoes/nova` para `/sessoes` e voltar (ou recarregar) para o áudio e reseta para **Sem som**; `/sessoes` não exibe dados de áudio.
- `AC-06` (R5): Falha/bloqueio da Web Audio API exibe mensagem discreta em pt-BR com "Tentar novamente" e "Seguir sem som" sem travar o cronômetro.

## Definition of done
- Todos os critérios `AC-01`..`AC-06` passando na superfície real (`/sessoes/nova`).
- `npx eslint src/features/sessions` sem erros e `npm run build` verde.
- Nenhum arquivo alterado fora de `Owns`.
