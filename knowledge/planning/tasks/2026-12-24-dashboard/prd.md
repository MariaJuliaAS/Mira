# PRD: Dashboard

> Written by `prj-spec-refine` after the user confirms the final summary. Business only: what and why, never how.
> Status: `confirmed` · Date: 2026-12-24 · Task: `knowledge/planning/tasks/2026-12-24-dashboard/`

## Summary

Construir a tela principal de **Dashboard** (`/dashboard`) da Mira para estudantes autenticados (após o onboarding), reunindo ações rápidas, agenda do dia, pendências atrasadas ("Cantinho da Vergonha"), cursos em andamento, livros em leitura, resumo semanal e consistência a partir dos dados já existentes na plataforma.

**Success measure:** Ao abrir `/dashboard`, o estudante consegue ver em um único lugar o que precisa estudar hoje, resolver ou reagendar pendências atrasadas, acompanhar seus cursos e livros ativos, conferir seu progresso semanal com números idênticos aos de `/progresso`, e iniciar uma sessão ou cadastrar novos itens em um clique.

## Main flow

1. O usuário autenticado com onboarding concluído acessa `/dashboard` (rota inicial após login).
2. No topo, pode acionar uma das **5 ações rápidas**: iniciar/retomar sessão de estudo (`/sessoes/nova`), cadastrar curso (`/cursos/novo`), ou abrir modal direto no Dashboard para adicionar atividade, livro ou objetivo (atualizando a tela ao salvar).
3. Visualiza o **Planejamento do dia** com a data atual, as atividades de hoje e o link "Ver planejamento completo" (`/planejamento`).
4. Caso existam atividades vencidas em aberto, visualiza o **Cantinho da Vergonha** com a contagem total de pendências e pode concluir, reagendar ou cancelar cada item diretamente dali.
5. Acompanha lado a lado **Meus cursos** (com barra de progresso e link "Ver todos" → `/cursos`) e **Meus livros** (com barra de progresso e link "Ver todos" → `/biblioteca`).
6. No rodapé, acompanha o **Resumo da semana** (horas estudadas vs. meta, sessões, dias estudados, tempo médio) e a **Consistência** (sequência atual, maior sequência e grade de 5 semanas), podendo navegar para `/progresso`.

## Actors and permissions

| Actor | Can | Cannot |
|---|---|---|
| Usuário autenticado (onboarding concluído) | Visualizar exclusivamente seus próprios dados no Dashboard; criar atividade, livro ou objetivo via modal; navegar para sessões, cursos, biblioteca, planejamento e progresso; concluir, reagendar ou cancelar suas próprias atividades no Cantinho da Vergonha. | Acessar ou alterar dados de outros usuários; editar inline detalhes completos de atividades, cursos ou livros no Dashboard. |
| Usuário não autenticado / onboarding pendente | — | Acessar `/dashboard` (redirecionado para `/login` ou `/onboarding` pelos guards existentes). |

## Business rules

| ID | Rule | When violated |
|---|---|---|
| R1 | **Ações rápidas do topo**: *Iniciar sessão de estudo* leva a `/sessoes/nova` (exibindo indicação de retomar caso já exista sessão ativa ou pausada); *Cadastrar curso* leva a `/cursos/novo`; *Adicionar atividade*, *Adicionar livro* e *Cadastrar objetivo* abrem modais de criação no próprio Dashboard e atualizam os blocos afetados ao salvar. | Se o usuário cancelar o modal ou falhar a validação do formulário, o modal permanece aberto com mensagens de erro em português e nenhum dado é alterado no Dashboard. |
| R2 | **Planejamento do dia**: lista atividades cuja `scheduled_date` é hoje com status `planned`, `in_progress` ou `completed` (excluindo `cancelled` e registros com soft delete), ordenadas por `start_time` crescente (atividades sem horário ao final). | Atividades canceladas ou de outros dias não aparecem; clicar em qualquer atividade navega para `/planejamento`. |
| R3 | **Elegibilidade do Cantinho da Vergonha**: entram apenas atividades abertas (`planned` ou `in_progress`, não excluídas) de dias anteriores (`scheduled_date < hoje`) ou de hoje cujo `start_time` já tenha passado ("Pendente hoje"). Objetivos não entram neste bloco. | Atividades de hoje já vencidas continuam visíveis no Planejamento do dia e também aparecem destacadas no Cantinho da Vergonha com selo "Pendente hoje". |
| R4 | **Ordenação e limite do Cantinho da Vergonha**: considera todas as pendências sem corte por antiguidade, ordenadas da mais antiga (maior atraso) para a mais recente ("Pendente hoje" por último), exibindo no máximo **5 itens** no card. | O selo no cabeçalho exibe sempre o total real (ex.: "12 pendências"); quando houver mais de 5, um link no rodapé do card direciona para `/planejamento`. |
| R5 | **Ações rápidas no Cantinho da Vergonha**: cada item oferece **concluir** (marca a atividade como `completed` diretamente, sem exigir sessão de estudo), **reagendar** (abre modal para escolher nova data/horário) e **cancelar** (abre confirmação e marca como `cancelled`). | Ao concluir, reagendar para data/horário futuro ou cancelar, o item sai imediatamente do Cantinho da Vergonha (e o Planejamento do dia reflete a atualização se aplicável). Em erro de rede/servidor, exibe feedback em português e mantém o item. |
| R6 | **Ocultação do Cantinho da Vergonha vazio**: quando o total de pendências elegíveis for `0`, o card do Cantinho da Vergonha não é renderizado. | O Dashboard exibe diretamente os demais blocos sem espaço vazio reservado para o Cantinho. |
| R7 | **Meus cursos**: exibe até **3 cursos** ativos (`in_progress`) ordenados por `position`; se houver menos de 3, completa com cursos `not_started` (na ordem `position`), nunca exibindo cursos `completed` ou excluídos. | Clicar em um curso abre `/cursos/:courseId`; o link "Ver todos" abre `/cursos`. |
| R8 | **Meus livros**: exibe até **3 livros** na estante `reading` (não excluídos), ordenados pelo mais recentemente atualizado (`updated_at` decrescente), sem completar com `want_to_read` ou `finished`. | Clicar em um livro abre `/biblioteca/:bookId`; o link "Ver todos" abre `/biblioteca`. |
| R9 | **Calendário semanal unificado (Domingo a Sábado)**: **Resumo da semana** e **Consistência** usam semanas de **Domingo a Sábado**, com a mesma regra de cálculo de horas, dias estudados, sequência atual e maior sequência do módulo `/progresso`. | Os números exibidos no Dashboard coincidem exatamente com os de `/progresso`; a grade de Consistência exibe 5 semanas (Domingo a Sábado), destacando dias estudados, o dia atual e os dias futuros da semana corrente. |
| R10 | **Resumo da semana e meta**: consolida sessões concluídas (`completed`, não excluídas) da semana corrente contra a meta semanal vigente (`study_goal_history` / `current_study_goals`), exibindo total estudado, meta, percentual, tempo restante, quantidade de sessões, dias estudados e tempo médio por sessão. | Quando a meta semanal é atingida ou ultrapassada, a barra fica em 100% e o texto exibe "Meta semanal atingida" no lugar de "faltam Xh Ymin". Quando há 0 sessões na semana, o tempo médio exibe "—". |

## States and transitions

- O Dashboard não introduz novos estados de domínio; ele consome e dispara transições já existentes em `activities` (`planned | in_progress` → `completed` ou `cancelled`, ou reagendamento mantendo aberta) e `study_sessions` (detecção de sessão `in_progress` ou `paused` para o botão principal).

## Exceptions and edge cases

- **Curso sem total de aulas (`total_lessons` nulo ou 0)**: não exibir percentual enganoso; manter barra zerada/oculta e exibir apenas a legenda de aulas concluídas (ex.: "12 aulas concluídas").
- **Livro sem total de páginas (`total_pages` nulo ou 0)**: não exibir percentual enganoso; manter barra zerada/oculta e exibir apenas a legenda de páginas lidas (ex.: "45 páginas lidas").
- **Blocos vazios** (*Planejamento do dia*, *Meus cursos*, *Meus livros*): manter o bloco visível com mensagem curta e atalho para cadastrar o primeiro item.
- **Semana sem sessões registradas**: exibir `0 min` estudados, `0%`, `0` sessões, `0` dias e tempo médio `—`; na Consistência, exibir `0 de N dias desta semana`.
- **Falha ao carregar dados ou executar ação rápida**: exibir mensagem de erro amigável em português (sem vazar erros crus do Supabase) e opção de tentar novamente.

## Scope

**In**

- Tela completa `/dashboard` seguindo o layout do Paper (`Mira v2 · Dashboard · Desktop`), adaptada para semana Domingo–Sábado.
- Barra de 5 ações rápidas (navegação + modais de criação de atividade, livro e objetivo).
- Planejamento do dia, Cantinho da Vergonha (com ações concluir/reagendar/cancelar), Meus cursos, Meus livros, Resumo da semana e Consistência.
- Estados de carregamento, erro e vazio para todos os blocos.

**Out (explicitamente)**

| Item | Note |
|---|---|
| Edição inline de atividades, cursos ou livros no Dashboard | Além das 3 ações do Cantinho da Vergonha, edições completas continuam nas respectivas telas de cada módulo. |
| Filtros, busca ou reordenação/personalização dos blocos do Dashboard | Mantém o layout fixo definido no Paper nesta entrega. |
| Notificações push ou lembretes automáticos de atividades vencidas | Fora de escopo; pendências são exibidas apenas ao abrir o Dashboard. |
| Objetivos com subtarefas / contagem de tópicos no Cantinho da Vergonha | Não existe no modelo atual de `goals`; caso seja desejado no futuro, entra como feature própria. |
| Criação de novas tabelas no banco ou alteração das regras do módulo `/progresso` | Dashboard consome as tabelas e regras já existentes. |

## Existing rules checked

| Existing rule | KB source | Effect |
|---|---|---|
| Rota `/dashboard` protegida por `PrivateRoute` após conclusão do onboarding | `knowledge/architecture/exports.md § UI routes` | keeps |
| Exclusão lógica (`deleted_at IS NULL`) em `goals`, `courses`, `books`, `activities` e `study_sessions` | `knowledge/architecture/data.md § Models / Entities` | keeps |
| Unicidade de sessão ativa (`in_progress` ou `paused`) por usuário | `knowledge/architecture/data.md § StudySession` | keeps |
| Reagendamento de atividade via `reschedule_activity` e cancelamento/conclusão de `activities` | `knowledge/architecture/data.md § Database RPCs` | keeps |
| Consolidação semanal de Progresso em semanas **Domingo a Sábado** com metas versionadas em `study_goal_history` | `knowledge/glossary/terms.md § Progress` e `knowledge/architecture/data.md § StudyGoalHistory` | keeps |
| Modelo de `goals` possui apenas `title`, `target_date` e `status` (sem subtarefas/tópicos) | `knowledge/architecture/data.md § Goal` | keeps |

## Critical points and resolutions

| Point | Resolution | Alternatives discarded |
|---|---|---|
| Composição do Cantinho da Vergonha | Apenas atividades abertas (`planned`/`in_progress`) de dias anteriores ou de hoje com horário vencido (mantendo as de hoje também no Planejamento do dia). | Incluir objetivos vencidos no Cantinho; ou exibir apenas atividades de dias anteriores. |
| Ações rápidas e estado vazio do Cantinho da Vergonha | Concluir direto (sem sessão), reagendar via modal, cancelar com confirmação; ocultar o card quando houver 0 pendências. | Exigir sessão de estudo ao concluir; manter card visível com estado vazio positivo. |
| Início da semana (Dom–Sáb vs. Seg–Dom) | Domingo a Sábado, mantendo consistência exata com `/progresso`. | Usar Segunda a Domingo só no Dashboard (divergiria de `/progresso`) ou alterar `/progresso`. |

## Unconfirmed assumptions

- Nenhuma.

## Parked technical items

- Reaproveitar as tabelas existentes do sistema (e consultas/lógicas já existentes dos módulos) em vez de criar uma tabela própria para o Dashboard (`prj-design` definirá a composição das queries e reuso de helpers).

## Not applicable

- **Notifications**: a tela não envia notificações externas nem lembretes agendados; apenas exibe feedback visual imediato na própria interface após ações do usuário.
- **External constraints**: produto individual sem integrações externas novas ou exigências regulatórias adicionais além das já existentes na Mira.
