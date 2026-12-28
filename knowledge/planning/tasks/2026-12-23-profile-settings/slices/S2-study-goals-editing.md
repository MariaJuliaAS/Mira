# S2: Seção Metas de estudo

## Goal

Implementar o componente `StudyGoalsSection` permitindo visualizar e editar **Meta semanal de horas**, **Meta semanal de dias** e **Meta diária de horas**, com validação Zod alinhada ao Onboarding, prevenção de salvamento duplicado quando não houve alteração e gravação versionada via `set_study_goals` preservando métricas passadas no Progresso.

## Rules covered

- `R6`, `R7`, `R8`

## Owns

- `src/features/profile/components/StudyGoalsSection.tsx` (implementar UI completa substituindo o stub de `S0`)

## Must not touch

- `src/app/router.tsx`, `src/components/Sidebar.tsx`, `src/components/UserAvatar.tsx`
- `src/features/profile/{types,schemas,utils,avatar,api}.ts`, `hooks/useProfileData.ts`, `pages/ProfileSettingsPage.tsx`
- `src/features/profile/components/ProfileSummaryCard.tsx`, `PersonalInfoSection.tsx`, `AccountSecuritySection.tsx`, `DeleteAccountModal.tsx`
- `src/features/progress/*`, `src/features/onboarding/*`, `src/features/auth/*`, `src/types/database.ts`, `package.json`

## In scope / Out of scope

**In scope**
- Seção **Metas de estudo** em layout 2 colunas no desktop (título + descrição *"Usadas no Dashboard e no cálculo da sua consistência semanal."* à esquerda; 3 campos lado a lado no desktop / empilhados no mobile + botão primário **Salvar metas** à direita; divisor inferior `--line`):
  - **Meta semanal de horas** (input numérico decimal, ex.: `10`, sufixo/dica `horas / semana`).
  - **Meta semanal de dias** (input numérico inteiro `1` a `7`, sufixo/dica `dias / semana`).
  - **Meta diária de horas** (input numérico decimal `0.5` a `16`, sufixo/dica `horas / dia`).
- Validação com `studyGoalsSchema` exibindo mensagens claras em PT-BR por campo e bloqueando envio inválido.
- Uso de `hasStudyGoalsChanged(initialGoals, values)` para evitar gerar nova linha duplicada no histórico quando nada mudou (exibindo feedback informativo amigável em PT-BR).
- Chamada independente a `updateStudyGoals` + `onGoalsUpdated()`, preservando os valores digitados em caso de erro de rede/servidor.

**Out of scope**
- Campo **Mínimo por dia válido (minutos)** do Paper (mantidos os 3 campos atuais do Onboarding/Progresso).
- Alteração de lógica do módulo `/progresso`.

## Depends on

- `S0`

## Parallel group

- `Group A` (executa em paralelo com `S1` e `S3`, sem arquivos em comum).

## Contracts it uses or exposes

- Consome de `S0`: `StudyGoalsSectionProps` (`types.ts`), `studyGoalsSchema` (`schemas.ts`), `hasStudyGoalsChanged` (`utils.ts`), `updateStudyGoals` (`api.ts`).

## Acceptance criteria

- **AC-05 (`R6, R8`):** Em **Metas de estudo**, testar envio com valores inválidos (`0` ou `8` dias/semana; horas semanais menores que a diária); depois informar valores válidos e clicar em **Salvar metas**; clicar novamente sem alterar valores. **Pass when:** valores inválidos mostram erro em PT-BR no campo e não salvam; valores válidos mostram confirmação de sucesso e persistem após reload sem alterar rascunhos não salvos de Informações pessoais; reenvio idêntico não gera erro nem histórico duplicado.
- **AC-06 (`R7`):** Alterar as metas em `/perfil`, navegar para `/progresso` e inspecionar uma semana passada no histórico de semanas. **Pass when:** a semana passada em `/progresso` mantém sua meta histórica original, enquanto o período atual/futuro passa a usar a nova meta salva.

## Definition of done

- `AC-05` e `AC-06` verificáveis na interface real.
- `npx tsc -b --noEmit`, `npm run build` e `npx eslint src/features/profile/components/StudyGoalsSection.tsx` passam com 0 erros/warnings.
- Nenhum arquivo fora de `Owns` alterado.
