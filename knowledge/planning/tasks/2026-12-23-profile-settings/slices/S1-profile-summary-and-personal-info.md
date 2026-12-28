# S1: Card de resumo (com avatar) e seção Informações pessoais

## Goal

Implementar os componentes `ProfileSummaryCard` (exibição de avatar/iniciais, nome, e-mail, data de ingresso, indicadores `Total estudado`, `Sessões`, `Maior sequência` e fluxo de envio/troca/remoção de foto) e `PersonalInfoSection` (edição de `Nome completo` e `Fuso horário`, com `E-mail` somente leitura e salvamento independente).

## Rules covered

- `R1`, `R2`, `R3`, `R4`, `R5`, `R8`, `R9`, `R12`

## Owns

- `src/features/profile/components/ProfileSummaryCard.tsx` (implementar UI completa substituindo o stub de `S0`)
- `src/features/profile/components/PersonalInfoSection.tsx` (implementar UI completa substituindo o stub de `S0`)

## Must not touch

- `src/app/router.tsx`, `src/components/Sidebar.tsx`, `src/components/UserAvatar.tsx`
- `src/features/profile/{types,schemas,utils,avatar,api}.ts`, `hooks/useProfileData.ts`, `pages/ProfileSettingsPage.tsx`
- `src/features/profile/components/StudyGoalsSection.tsx`, `AccountSecuritySection.tsx`, `DeleteAccountModal.tsx`
- `src/features/auth/*`, `src/types/database.ts`, `package.json`

## In scope / Out of scope

**In scope**
- Card de resumo no topo com fundo `--butter-100`, raio `20px`–`24px`, `UserAvatar` de `72px`, nome, `email · Membro desde [mês] de [ano]`, link/botões para **Alterar foto de perfil** e **Remover foto** (quando houver foto), e 3 métricas alinhadas à direita (`Total estudado`, `Sessões`, `Maior sequência`) usando tipografia Bricolage Grotesque 800.
- Validação de arquivo via `validateAvatarFile` antes do upload (`JPG`, `PNG`, `WebP` até 2 MB), salvamento imediato via `uploadProfileAvatar` / `removeProfileAvatar` + `onProfileUpdated()`, exibindo erro claro em PT-BR no card se falhar.
- Seção **Informações pessoais** em layout 2 colunas no desktop (descrição à esquerda `280px`, formulário à direita `flex-1`, divisor inferior `--line`):
  - **Nome completo** (`input` editável, validado com `personalInfoSchema`).
  - **E-mail** (`input` desabilitado/somente leitura).
  - **Fuso horário** (`select` estilizado com opções de `getTimezoneOptions(profile.timezone)`).
  - Botão primário **Salvar alterações** (`--butter-500`, texto `--ink`, pílula/arredondado conforme design system), com feedback inline de sucesso ou erro em PT-BR.

**Out of scope**
- Campo **Foco atual (opcional)** do Paper (`R12`).
- Qualquer lógica das seções **Metas de estudo** ou **Segurança e conta**.

## Depends on

- `S0`

## Parallel group

- `Group A` (executa em paralelo com `S2` e `S3`, sem arquivos em comum).

## Contracts it uses or exposes

- Consome de `S0`: `ProfileSummaryCardProps`, `PersonalInfoSectionProps` (`types.ts`), `personalInfoSchema`, `validateAvatarFile` (`schemas.ts`), `updatePersonalInfo`, `uploadProfileAvatar`, `removeProfileAvatar` (`api.ts`), `getTimezoneOptions` (`utils.ts`), `UserAvatar` (`src/components/UserAvatar.tsx`).

## Acceptance criteria

- **AC-01 (`R1, R9, R12`):** Acessar `/perfil` deslogado redireciona para `/login`; autenticado, clicar no card do rodapé da barra lateral abre **Perfil e configurações** com card de resumo (`Total estudado`, `Sessões`, `Maior sequência`, `Membro desde`) e sem seção **Preferências**, campo **Foco atual** nem botão **Alterar senha**. **Pass when:** screenshot mostra a tela única com sidebar ativa no rodapé e os 3 indicadores no card de resumo sem os itens fora de escopo.
- **AC-02 (`R2, R3, R4, R8`):** Em **Informações pessoais**, verificar **E-mail** bloqueado, tentar salvar nome com 1 caractere (bloqueia e exibe erro em PT-BR) e depois salvar nome válido + fuso horário. **Pass when:** screenshot após salvar mostra mensagem de sucesso, nome atualizado imediatamente no card de resumo e na barra lateral, e persiste após recarregar a página.
- **AC-03 (`R5, R8`):** Tentar enviar arquivo inválido (`.txt` ou > 2 MB) no card de resumo; depois enviar imagem PNG/JPG/WebP válida ≤ 2 MB; por fim clicar para remover a foto. **Pass when:** arquivo inválido exibe erro em PT-BR sem perder estado anterior; upload válido exibe a foto no card de resumo e na barra lateral (persistindo após reload); remoção restaura as iniciais em ambos.
- **AC-04 (`R9`):** Abrir `/perfil` com conta sem sessões concluídas. **Pass when:** screenshot do card de resumo exibe `0h`, `0` e `0 dias` sem `NaN` ou erro.

## Definition of done

- `AC-01`, `AC-02`, `AC-03` e `AC-04` verificáveis na interface real.
- `npx tsc -b --noEmit`, `npm run build` e `npx eslint src/features/profile/components/ProfileSummaryCard.tsx src/features/profile/components/PersonalInfoSection.tsx` passam com 0 erros/warnings.
- Nenhum arquivo fora de `Owns` alterado.
