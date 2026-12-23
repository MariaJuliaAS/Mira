# PRD: Progresso — Consistência, Evolução e Relatórios

> Written by `prj-spec-refine` after the user confirms the final summary. Business only: what and why, never how.
> Status: `confirmed` · Date: 2026-12-23 · Task: `knowledge/planning/tasks/2026-12-23-progress-consistency-reports/`

## Summary

Disponibilizar o módulo **Progresso** (`/progresso`) para usuários autenticados da Mira, reunindo duas visões — **Consistência e evolução** e **Desempenho e relatórios** — para acompanhar constância de estudos, cumprimento de metas diárias e semanais, distribuição de tempo por objetivo e evolução de acertos em questões a partir das sessões concluídas.

**Success measure:** o usuário consegue consultar sua sequência atual e histórica, verificar o ritmo mensal e semanal frente às metas configuradas e analisar desempenho (horas, sessões, páginas lidas, vídeos assistidos, questões e tempo por objetivo) sem inconsistências em relação ao histórico de sessões.

## Main flow

1. O usuário autenticado acessa **Progresso** (`/progresso`) pelo menu lateral (`Sidebar`).
2. O sistema abre por padrão na aba **Consistência** (`Consistência e evolução`), exibindo os 5 KPIs do topo (`Sequência atual`, `Maior sequência`, `Meta semanal`, `Dias válidos no mês` e `Revisões no mês`), o calendário do mês atual, `Estudo vs. Revisão`, `Histórico de semanas` e `Evolução das horas` (modo `Semanas`).
3. O usuário pode navegar para meses anteriores pelas setas `< >` do calendário, inspecionar detalhes via tooltips e alternar `Evolução das horas` entre `Semanas` e `Meses`.
4. Ao selecionar a aba **Desempenho e relatórios**, o sistema exibe os filtros de período (padrão `Últimos 30 dias`) e objetivo (`Objetivo: Todos`), os 4 KPIs principais (`Horas estudadas`, `Sessões`, `Dias estudados`, `Revisões`), as 3 métricas complementares (`Páginas lidas`, `Vídeos assistidos`, `Desempenho em questões`), `Tempo por objetivo` e `Evolução dos acertos`.
5. Ao alterar o período ou o objetivo selecionado, todos os indicadores e gráficos da aba **Desempenho e relatórios** são recalculados para o recorte escolhido.

## Actors and permissions

| Actor | Can | Cannot |
|---|---|---|
| Usuário autenticado (com onboarding concluído) | Visualizar seus próprios indicadores de consistência e desempenho, navegar por meses anteriores no calendário, alternar entre abas e modos (`Semanas` / `Meses`) e filtrar relatórios por período e objetivo. | Editar sessões ou metas por esta tela, navegar para meses futuros no calendário ou acessar dados de outros usuários. |
| Visitante não autenticado | Ser redirecionado para `/login`. | Acessar `/progresso` ou visualizar qualquer dado de estudo. |

## Business rules

| ID | Rule | When violated |
|---|---|---|
| R1 | Apenas sessões com `status = completed` e `deleted_at` nulo entram nos cálculos das duas telas. | Sessões `in_progress`, `paused` ou excluídas logicamente são ignoradas até serem concluídas (ou permanecem fora dos cálculos). |
| R2 | Um dia é considerado válido ("dia estudado") se possuir pelo menos 1 sessão elegível concluída naquela `session_date`, independentemente da duração. | Dias sem sessão concluída aparecem como dia de pausa (se passados) ou dia futuro (se posteriores a hoje). |
| R3 | No calendário de **Consistência e evolução**, dias válidos são exibidos em amarelo claro quando o total estudado no dia fica abaixo de `daily_hours_goal` vigente naquela data, e em amarelo escuro quando atinge ou supera `daily_hours_goal`. | Quando o total estudado fica abaixo da meta diária, o dia aparece em amarelo claro sem perder o status de dia válido. |
| R4 | Toda a lógica semanal do módulo Progresso usa semanas de **Domingo a Sábado** (`DOM–SÁB`). | Não aplicável (regra fixa de agrupamento). |
| R5 | A `Sequência atual` soma os dias válidos de semanas encerradas consecutivas em que o usuário atingiu `weekly_days_goal`, mais os dias válidos da semana atual. Se uma semana encerra abaixo de `weekly_days_goal`, a sequência quebra e recomeça na próxima semana válida. A `Maior sequência` exibe o maior total histórico já atingido e o mês/ano do recorde (`recorde em mmm/aaaa`). | Ao encerrar uma semana sem cumprir `weekly_days_goal`, a sequência atual zera (ou reinicia apenas com os dias válidos da nova semana em andamento). |
| R6 | O KPI `Meta semanal` exibe `<dias válidos na semana atual> / <weekly_days_goal atual> dias` com estado `em andamento` (enquanto abaixo da meta) ou `meta batida` (ao atingir ou superar). | Enquanto abaixo da meta semanal de dias, permanece no estado `em andamento`. |
| R7 | Ao navegar entre meses pelas setas `< >`, atualizam o rótulo do cabeçalho (`PROGRESSO · <MÊS ANO>`), o calendário, `Dias válidos no mês` (sobre os dias corridos até hoje no mês atual, ou sobre o total de dias do mês em meses encerrados), `Revisões no mês`, `Estudo vs. Revisão` e `Histórico de semanas`. Permanecem sempre no contexto atual: `Sequência atual`, `Maior sequência`, `Meta semanal` e `Evolução das horas`. | O botão `>` fica desabilitado no mês atual, impedindo navegação para meses futuros. |
| R8 | No `Histórico de semanas` e na intensidade diária do calendário, datas passadas usam a meta vigente naquela data conforme `study_goal_history.valid_from`. | Se não houver registro anterior à data consultada, aplica-se o registro de meta mais antigo disponível do usuário. |
| R9 | O bloco `Estudo vs. Revisão` divide as sessões elegíveis do mês selecionado entre `Estudo novo` (`is_review = false`) e `Revisão` (`is_review = true`), exibindo quantidade, percentual e soma de horas de cada grupo. | Quando não há sessões no mês selecionado, exibe estado vazio sem divisão por zero. |
| R10 | O gráfico `Evolução das horas` permanece ancorado na data atual. No modo `Semanas`, exibe as últimas **12 semanas** (Domingo–Sábado) e compara a média das últimas 4 semanas contra as primeiras 4 semanas, citando a `weekly_hours_goal` atual. No modo `Meses`, exibe os últimos **6 meses** e compara a média dos últimos 3 meses contra os primeiros 3 meses. | Semanas ou meses sem sessões concluídas aparecem com `0h` mantendo a continuidade da linha do tempo. |
| R11 | A aba **Desempenho e relatórios** filtra os dados por período (`Esta semana`: domingo atual até hoje; `Últimos 30 dias`: hoje e 29 dias anteriores; `Últimos 3 meses`: hoje e 89 dias anteriores) e por `Objetivo` (`Todos` ou qualquer objetivo não excluído do usuário, independentemente do status `active`, `paused`, `completed` ou `archived`). | Combinações de filtro sem sessões correspondentes exibem os estados vazios definidos em R14. |
| R12 | O badge percentual de `Horas estudadas` (`+X%` / `-X%` vs. período anterior) compara o total de horas do período selecionado com a janela imediatamente anterior equivalente (`Esta semana`: domingo até o mesmo dia da semana anterior; `Últimos 30 dias`: 30 dias anteriores; `Últimos 3 meses`: 90 dias anteriores). | Quando o período anterior tem `0h` estudadas, o badge percentual é omitido. |
| R13 | `Tempo por objetivo` soma horas e percentual por objetivo com tempo > 0 no período (incluindo objetivos `archived` ou `completed`) e agrupa sessões sem objetivo (`goal_id` nulo) em uma linha final `Sem objetivo` (oculta se `0h`); quando filtrado por um objetivo específico, exibe apenas esse objetivo (`100%`). `Evolução dos acertos` agrupa taxa de acerto (`questions_correct / questions_total`) por **dia** (`Esta semana`), por **semana** (`Últimos 30 dias`) e por **mês** (`Últimos 3 meses`), exibindo apenas períodos com `questions_total > 0` e o resumo `X% → Y%` do primeiro ao último ponto com questões. | Períodos sem questões resolvidas são omitidos do gráfico `Evolução dos acertos`; objetivos com `0h` no período não aparecem em `Tempo por objetivo`. |
| R14 | O módulo é somente leitura com tooltips informativos (horas e sessões por dia no calendário; taxa de acerto e volume de questões nos pontos de `Evolução dos acertos`), sem navegação obrigatória por clique. Sem sessões no recorte, KPIs exibem `0` e gráficos exibem estado vazio; sem questões no período, exibe `0 resolvidas`, `—` na taxa de acerto e estado vazio em `Evolução dos acertos`; com apenas 1 período com questões, exibe o ponto único e o percentual sem seta `→`. | Nenhuma divisão por zero, `NaN` ou gráfico quebrado é exibido ao usuário. |

## States and transitions

- **Dia no calendário mensal:** `futuro` → (chega a data sem sessão concluída) `pausa` → (conclui 1+ sessão com total abaixo de `daily_hours_goal`) `estudado (amarelo claro)` → (atinge ou supera `daily_hours_goal`) `estudado (amarelo escuro)`. O dia atual recebe destaque visual de contorno.
- **Semana no histórico:** `em andamento` (semana corrente abaixo de `weekly_days_goal`) → `meta batida` (atinge ou supera `weekly_days_goal`) ou encerrada abaixo da meta (`X / Y dias`).

## Exceptions and edge cases

- **Sessões em andamento ou pausadas:** ignoradas em todos os cálculos até que sejam concluídas (`status = completed`).
- **Período anterior com `0h`:** o badge de variação percentual em `Horas estudadas` é omitido.
- **Sem questões registradas no período:** `Desempenho em questões` exibe `0 resolvidas` e `—` na taxa de acerto; `Evolução dos acertos` exibe mensagem de estado vazio.
- **Apenas 1 período com questões no intervalo:** `Evolução dos acertos` exibe o ponto único e o percentual único, sem seta `→`.
- **Sessões com `goal_id` nulo:** agrupadas em `Sem objetivo` ao final de `Tempo por objetivo`, exibida somente quando houver tempo > 0 sem objetivo no período.
- **Sessões de objetivos arquivados ou concluídos:** permanecem contabilizadas nos totais e listadas em `Tempo por objetivo` caso tenham tempo no período.
- **Navegação para meses sem dados:** permitida para meses anteriores (exibindo `0` nos KPIs mensais e estados vazios nos blocos mensais); bloqueada para meses futuros (`>` desabilitado no mês atual).

## Scope

**In**

- Registro da rota privada `/progresso` ativando o item `Progresso` já existente na `Sidebar`.
- Aba **Consistência e evolução**: 5 KPIs no topo, calendário mensal com navegação `< >` e 2 níveis de intensidade, `Estudo vs. Revisão`, `Histórico de semanas`, nota explicativa ajustada às regras definidas, gráfico `Evolução das horas` com alternância `Semanas` / `Meses` e tooltips.
- Aba **Desempenho e relatórios**: filtros de período (`Esta semana`, `Últimos 30 dias`, `Últimos 3 meses`) e `Objetivo`, 4 KPIs principais, 3 métricas complementares (`Páginas lidas`, `Vídeos assistidos`, `Desempenho em questões`), `Tempo por objetivo`, `Evolução dos acertos` e tooltips.

**Out (explicitly)**

| Item | Note |
|---|---|
| Exportação de relatórios (PDF / CSV) | Fora do escopo inicial; pode entrar em iteração futura. |
| Filtro por curso ou por tipo de atividade em Progresso | Não previsto no design atual no Paper. |
| Configuração de "tempo mínimo diário" separada de `daily_hours_goal` | Descartada em favor da regra "≥ 1 sessão concluída = dia válido", evitando novo campo de configuração. |
| Edição de metas ou navegação por clique em dias/objetivos para `/sessoes` | Módulo focado em leitura nesta entrega; pode evoluir posteriormente. |

## Existing rules checked

| Existing rule | KB source | Effect |
|---|---|---|
| `Sidebar` já exibe link para `/progresso`, ainda sem rota registrada em `router.tsx`. | `knowledge/architecture/exports.md § UI routes` | keeps (completa a rota faltante) |
| `study_sessions` já armazena `session_date`, `status`, `duration_minutes`, `is_review`, `pages_read`, `video_minutes`, `questions_total`, `questions_correct`, `goal_id` e `deleted_at`. | `knowledge/architecture/data.md § StudySession` | keeps |
| `study_goal_history` e `current_study_goals` já versionam `daily_hours_goal`, `weekly_days_goal` e `weekly_hours_goal` por `valid_from`. | `knowledge/architecture/data.md § StudyGoalHistory` | keeps |
| `goals` possui status `active | paused | completed | archived` e soft delete `deleted_at`. | `knowledge/architecture/data.md § Goal` | keeps |
| Soft delete: consultas ativas filtram `.is('deleted_at', null)`. | `knowledge/glossary/terms.md` | keeps |

## Critical points and resolutions

| Point | Resolution | Alternatives discarded |
|---|---|---|
| Critério de "dia válido" e uso do tempo estudado no dia | Qualquer dia com ≥ 1 sessão concluída é válido; o tempo estudado vs. `daily_hours_goal` define os 2 tons de amarelo no calendário. | Piso fixo de 15 minutos; exigir 100% da `daily_hours_goal` para validar o dia; criar nova configuração persistida de tempo mínimo diário. |
| Regra de sequência atual e maior sequência com dias de pausa | Soma os dias válidos das semanas encerradas consecutivas que bateram `weekly_days_goal` + dias válidos da semana atual; zera quando uma semana encerra abaixo da meta semanal. | Tolerância fixa de 1 dia isolado sem estudar; sequência estrita de dias consecutivos sem descanso. |
| Escopo da navegação mensal (`< >`) | Atualiza cabeçalho do mês, calendário, `Dias válidos no mês`, `Revisões no mês`, `Estudo vs. Revisão` e `Histórico de semanas`; mantém `Sequência atual`, `Maior sequência`, `Meta semanal` e `Evolução das horas` sempre no contexto atual. | Ancorar `Evolução das horas` no mês selecionado (reavaliado e descartado pelo usuário por já exibir janela longa de 12 semanas / 6 meses). |
| Sessões sem objetivo e objetivos não ativos em relatórios | Filtro inclui todos os objetivos não excluídos; `Tempo por objetivo` mostra objetivos com tempo > 0 (inclusive arquivados/concluídos) e agrupa `goal_id` nulo em `Sem objetivo`. | Ocultar sessões sem objetivo; listar apenas objetivos `active`. |
| Padrão de semana e granularidade dos gráficos | Semanas Domingo–Sábado em todo o módulo; `Evolução das horas` com 12 semanas / 6 meses; `Evolução dos acertos` por dia (`Esta semana`), semana (`Últimos 30 dias`) e mês (`Últimos 3 meses`). | Semanas Segunda–Domingo; granularidade única para todos os períodos. |

## Unconfirmed assumptions

- Nenhuma.

## Parked technical items

- **Backend / Schema:** nenhuma nova tabela ou coluna é necessária para atender às regras fechadas (todos os dados brutos já existem em `study_sessions`, `goals` e `study_goal_history`).
- Decidir em `prj-design` se as agregações (cálculo de sequência histórica, calendário mensal, evolução de horas e relatórios por período/objetivo) serão executadas via RPC/view no Supabase Postgres ou via consultas/agregações no frontend, avaliando volume de sessões e necessidade de índice em `study_sessions (user_id, session_date)`.
- Definir o uso de `profiles.timezone` para determinar a data de "hoje", a semana atual e o mês atual sem divergências de fuso horário.

## Not applicable

- **Notifications:** não aplicável — o módulo Progresso é puramente analítico e de leitura, sem envio de alertas, lembretes ou e-mails.
- **External constraints (policy, regulation, other teams):** não aplicável — funcionalidade interna da Mira que opera exclusivamente sobre os dados do próprio usuário autenticado.
