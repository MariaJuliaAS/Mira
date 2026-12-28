# PRD: Planejamento de Estudos (Fase 5)

> Written by `prj-spec-refine` after the user confirms the final summary. Business only: what and why, never how.
> Status: `confirmed` · Date: 2026-12-21 · Task: `knowledge/planning/tasks/2026-12-21-study-planning/`

## Summary

A tela de Planejamento permite ao estudante organizar sua rotina semanal de estudos cadastrando, filtrando e acompanhando atividades — com data, tipo, prioridade, curso e objetivo — em visualizações de calendário semanal e lista, com páginas dedicadas para cadastro e edição.

**Success measure:** O estudante consegue planejar sua semana, alternar entre calendário e lista, identificar rapidamente pendências de hoje e atrasos, e atualizar o andamento das atividades (concluir, reagendar, cancelar, reabrir, editar ou excluir) mantendo consistência com seus objetivos e cursos.

## Main flow

1. O estudante acessa **Planejamento** pelo menu lateral (`/planejamento`).
2. Visualiza as atividades da semana atual (segunda a domingo, no fuso horário do perfil) em modo **Calendário semanal** ou **Lista**, podendo navegar entre semanas e voltar rapidamente para **Hoje**.
3. Pode filtrar por objetivo, curso, tipo, prioridade e status, além de buscar por texto (título ou observação), com filtros aplicados em ambas as visualizações.
4. Para criar uma atividade, abre o **modal de cadastro** na própria tela de Planejamento, preenche título, data, tipo, prioridade (padrão Média) e campos opcionais (horário de início, duração estimada, curso, objetivo, observações) e salva.
5. Ao interagir com uma atividade (calendário ou lista), pode executar ações rápidas: **Concluir**, **Reagendar** (nova data), **Editar** (página dedicada), **Cancelar**, **Reabrir** (quando concluída ou cancelada) ou **Excluir**.
6. Ao tentar excluir um objetivo ou curso que possua atividades vinculadas, o sistema exibe um modal de confirmação permitindo escolher entre excluir as atividades abertas junto ou manter todas as atividades sem o vínculo.

## Actors and permissions

| Actor | Can | Cannot |
|---|---|---|
| Estudante autenticado | Visualizar, criar, editar, concluir, reagendar, cancelar, reabrir e excluir suas próprias atividades; filtrar e buscar seu planejamento | Acessar ou modificar atividades, cursos ou objetivos de outros usuários; usar o planejamento sem estar autenticado |
| Visitante não autenticado | — | Acessar qualquer tela ou dado de planejamento (redirecionado para `/login`) |

## Business rules

| ID | Rule | When violated |
|---|---|---|
| R1 | Toda atividade deve possuir título, data, tipo e prioridade (padrão: Média). | O formulário impede o envio e destaca os campos obrigatórios com mensagem clara em português. |
| R2 | Os tipos permitidos são 7 (Aula, Leitura, Resolução de questões, Revisão, Simulado, Prática, Outro), exibidos no calendário em 4 grupos de cor (Aula/Leitura → Aula; Revisão → Revisão; Resolução de questões/Prática/Outro → Prática; Simulado → Simulado). | Opções fora dessa lista não são aceitas no cadastro/edição. |
| R3 | A prioridade deve ser Baixa, Média ou Alta (padrão Média). | Valores inválidos não são aceitos; se não alterado, assume Média. |
| R4 | Horário de início, duração estimada, curso, objetivo e observações são opcionais; é permitido cadastrar em datas passadas e ter sobreposição de horários. | Se duração ou horário tiver formato inválido, o formulário impede o envio e sinaliza o campo; sobreposições não bloqueiam o salvamento. |
| R5 | Consistência curso–objetivo: ao selecionar um curso que já possui objetivo vinculado, o campo objetivo é preenchido automaticamente com esse objetivo; não é permitido combinar um curso com um objetivo diferente do seu. | O formulário bloqueia/ajusta a seleção divergente e informa que o objetivo deve corresponder ao curso escolhido. |
| R6 | Ao criar uma nova atividade, apenas objetivos com status Ativo ou Pausado aparecem como opção de vínculo; atividades já cadastradas ligadas a objetivos arquivados preservam o vínculo. | Objetivos arquivados ou concluídos não são oferecidos para novos vínculos (mantidos apenas se já estiverem vinculados em edição). |
| R7 | Reagendar altera a data da mesma atividade (permitindo qualquer data) e ativa o indicador visual "Reagendada"; se reagendada para hoje ou data futura, deixa de ser exibida como "Atrasada". | Se a nova data não for informada, a confirmação de reagendamento fica bloqueada. |
| R8 | Ao excluir um objetivo ou curso que possua atividades vinculadas, exibir modal com duas opções: (a) excluir junto apenas as atividades abertas (Planejada e Em andamento), preservando as Concluídas sem vínculo; ou (b) manter todas as atividades, removendo apenas o vínculo com o item excluído. | A exclusão do objetivo/curso não ocorre até que o estudante escolha uma das opções no modal. |
| R9 | A semana do calendário vai de segunda a domingo e os indicadores de "Pendente (hoje)" e "Atrasada" usam a data atual no fuso horário do perfil do usuário. | Atividades abertas com data anterior a hoje exibem "Atrasada"; com data igual a hoje exibem "Pendente (hoje)". |
| R10 | A contagem de atividades exibida nos cards de Objetivos (Tela 5) deve refletir o número real de atividades vinculadas não excluídas do objetivo. | Nunca exibir contagem fixa/fictícia após a entrega da Fase 5. |

## States and transitions

- **Estados principais:** `Planejada`, `Em andamento`, `Concluída`, `Cancelada`.
- **Indicadores derivados (não são estados armazenados separados):**
  - `Pendente (hoje)`: atividade em `Planejada` ou `Em andamento` cuja data é hoje (no fuso do perfil).
  - `Atrasada`: atividade em `Planejada` ou `Em andamento` cuja data é anterior a hoje (no fuso do perfil).
  - `Reagendada`: selo exibido quando a atividade já passou por reagendamento.
- **Transições permitidas:**
  - `Planejada` → `Em andamento`, `Concluída`, `Cancelada`, ou reagendada (mantém `Planejada` + selo `Reagendada`).
  - `Em andamento` → `Concluída`, `Cancelada`, `Planejada`, ou reagendada.
  - `Concluída` → `Planejada` (reabrir).
  - `Cancelada` → `Planejada` (reabrir).
  - Qualquer estado → excluída (sai das listagens e do calendário).

## Exceptions and edge cases

- **Objetivo/curso excluído sem atividades vinculadas:** segue fluxo normal de confirmação de exclusão sem exibir a escolha de vínculos.
- **Objetivo arquivado:** atividades existentes continuam exibindo o objetivo vinculado; novas atividades não listam objetivos arquivados.
- **Semana sem atividades ou filtros sem resultado:** exibir estado vazio orientando o usuário a criar uma atividade ou limpar filtros.
- **Link direto para atividade inexistente ou de outro usuário:** redirecionar ou exibir mensagem de atividade não encontrada sem expor dados.

## Scope

**In**

- Tela de Planejamento (`/planejamento`) com visualizações **Calendário semanal** (segunda–domingo) e **Lista**, navegação entre semanas e botão "Hoje".
- Páginas dedicadas de **Cadastro** e **Edição** de atividade (seguindo o design do Paper).
- Ações rápidas: Concluir, Reagendar, Editar, Cancelar, Reabrir e Excluir.
- Filtros (objetivo, curso, tipo, prioridade, status) e busca por texto em ambas as visualizações.
- Modal de escolha de tratamento de atividades vinculadas ao excluir objetivo ou curso (R8).
- Atualização da contagem real de atividades vinculadas nos cards de Objetivos (Tela 5).

**Out (explicitly)**

| Item | Note |
|---|---|
| Metas com alvo numérico (ex.: "3 de 5 tópicos") | Fora da Fase 5; será reavaliado na Fase 7 (Dashboard / Cantinho da Vergonha). |
| Ação "Iniciar sessão" a partir de uma atividade | Depende da Fase 6 (Sessões de estudo e cronômetro). |
| Notificações/lembretes (e-mail, push) | Escopo futuro já cortado no handoff do projeto. |
| Dashboard / Cantinho da Vergonha | Pertence à Fase 7 (Camada analítica). |

## Existing rules checked

| Existing rule | KB source | Effect |
|---|---|---|
| Rotas internas protegidas por autenticação (`PrivateRoute`); sidebar já possui link `/planejamento` | `knowledge/architecture/exports.md` | keeps |
| Objetivos e cursos usam exclusão lógica via RPCs (`soft_delete_goal`, `soft_delete_course`) | `knowledge/architecture/data.md` | changes |
| Curso possui vínculo opcional com Objetivo (`goal_id`) | `knowledge/architecture/data.md` | keeps |
| Semana segunda–domingo e fuso horário no perfil (`America/Fortaleza` padrão) | `knowledge/architecture/data.md`, `knowledge/glossary/terms.md` | keeps |

## Critical points and resolutions

| Point | Resolution | Alternatives discarded |
|---|---|---|
| 7 tipos × 4 cores no calendário | Guardar 7 tipos e agrupar em 4 cores apenas na visualização do calendário | Reduzir cadastro para apenas 4 tipos |
| Estados vs. atraso/reagendamento | 4 estados principais + "Atrasada" e "Pendente (hoje)" derivados pela data + selo "Reagendada" na mesma atividade | Criar nova atividade ao reagendar; armazenar "Atrasada" como status fixo |
| Consistência curso–objetivo | Auto-preencher objetivo do curso e impedir divergência | Permitir curso do Objetivo A vinculado ao Objetivo B |
| Exclusão de objetivo/curso com atividades | Modal com escolha: excluir apenas atividades abertas (preservando Concluídas) ou manter todas sem vínculo | Desvincular sempre sem perguntar; excluir inclusive histórico concluído |
| Fluxo de cadastro/edição | Modal na própria tela de Planejamento (ajustado pelo usuário na Etapa 4) | Páginas dedicadas separadas |

## Unconfirmed assumptions

Nenhuma — todas as decisões de negócio e pontos críticos foram confirmados pelo usuário.

## Parked technical items

- Seguir o fluxo vertical da Mira: Etapa 2 (análise técnica do banco sem SQL, cruzando com os artboards `27Z-0` e `2FF-0` do Paper) → Etapa 3 (SQL seguro/RLS no Supabase + script de verificação) → Etapa 4 (Frontend + regeneração de `src/types/database.ts`).
- Avaliar no Design técnico como `soft_delete_goal` e `soft_delete_course` receberão a opção escolhida no modal (excluir atividades abertas vs. apenas desvincular).

## Not applicable

- **Notifications:** fora de escopo nesta fase conforme decisões do projeto (apenas indicadores visuais internos na tela).
- **External constraints:** plataforma pessoal de estudos sem restrições regulatórias ou integrações externas além do Supabase já existente.
