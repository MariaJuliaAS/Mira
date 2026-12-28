# PRD: Sessões de Estudo

> Written by `prj-spec-refine` after the user confirms the final summary. Business only: what and why, never how.
> Status: `confirmed` · Date: 2026-12-22 · Task: `knowledge/planning/tasks/2026-12-22-study-sessions/`

## Summary

Permitir que o estudante cronometre suas sessões de estudo (vinculadas a atividade planejada, objetivo, curso e conteúdo, ou em modo livre), registre as métricas produzidas ao finalizar e acompanhe ou gerencie seu histórico de estudos em `/sessoes`.

**Success measure:** O estudante consegue iniciar, pausar, retomar e finalizar uma sessão sem perder o tempo em andamento, registrar métricas (páginas lidas, tempo de vídeo, questões, revisão, observações) com eventual correção de tempo, e consultar, editar ou excluir suas sessões vendo o impacto imediato nos indicadores semanais.

## Main flow

1. O estudante acessa `/sessoes` pela barra lateral e visualiza o resumo de estudos (esta semana vs. meta semanal, total no período selecionado, média por sessão e percentual de revisões) e a lista de sessões agrupadas por dia.
2. Ele clica em **Iniciar nova sessão** e entra na tela de preparação em modo foco ("Pronta para iniciar").
3. Opcionalmente, seleciona uma atividade planejada aberta em um seletor (ou escolhe **Sessão livre**), ajusta Objetivo e Curso e informa o Conteúdo (assunto, capítulo ou tópico) — todos opcionais.
4. Clica em **Iniciar sessão**: o cronômetro começa a contar o tempo efetivo de estudo e, caso haja atividade planejada com status `planned`, ela passa para `in_progress`.
5. Durante o estudo, o estudante pode **Pausar** e **Retomar** quantas vezes precisar (com o tempo pausado descontado do tempo efetivo) ou clicar em **Sair do foco** sem perder a sessão ativa.
6. Ao clicar em **Finalizar**, abre a tela de **Finalização da sessão** (ainda não salva), exibindo o tempo calculado pelo cronômetro, campos para corrigir o tempo antes de salvar, resumo de data/horários/vínculos e o formulário opcional: conteúdo estudado, páginas lidas, tempo de vídeo assistido, desempenho em questões, marcação de revisão, opção para concluir a atividade planejada vinculada e observações.
7. Ele clica em **Salvar sessão** (ou em **Descartar sessão**, mediante confirmação) e retorna para `/sessoes` com a sessão registrada e os indicadores atualizados.
8. Na página `/sessoes`, o estudante pode buscar por conteúdo ou observação, filtrar (período, objetivo, curso e "Só revisões"), carregar mais sessões e abrir **Detalhes da sessão** para ver o impacto nos indicadores da semana, **Editar sessão** ou **Excluir** (mediante confirmação).

## Actors and permissions

| Actor | Can | Cannot |
|---|---|---|
| Estudante autenticado | Iniciar, pausar, retomar, finalizar, descartar, listar, buscar, filtrar, visualizar, editar e excluir suas próprias sessões de estudo | Acessar, editar ou excluir sessões de outros usuários; manter mais de uma sessão ativa simultaneamente |

## Business rules

| ID | Rule | When violated |
|---|---|---|
| R1 | Apenas uma sessão de estudo pode estar ativa (em andamento ou pausada) por vez por estudante. | Ao tentar iniciar outra sessão enquanto houver uma ativa, o estudante é direcionado para retomar ou finalizar a sessão em andamento. |
| R2 | O cronômetro contabiliza apenas o tempo efetivo de estudo, descontando integralmente o tempo em pausa. | Durante a pausa, o cronômetro permanece congelado e indica que o tempo não está sendo contado. |
| R3 | O tempo efetivo final para salvar uma sessão (cronometrado ou corrigido manualmente) deve ser de no mínimo 1 minuto e no máximo 24 horas. | Impede salvar e informa o limite; se o cronômetro parar com menos de 1 minuto, permite corrigir o tempo manualmente para pelo menos 1 minuto ou descartar a sessão. |
| R4 | A correção manual de tempo (na finalização ou na edição) altera o tempo efetivo salvo e os indicadores, preservando a data e os horários originais de início/término e o total de pausas do cronômetro. | Comportamento aplicado automaticamente ao salvar ou editar a sessão. |
| R5 | Todos os vínculos (atividade planejada, objetivo, curso) e o campo de conteúdo são opcionais para iniciar e salvar uma sessão livre. | Se o conteúdo ficar vazio, a sessão é exibida com um rótulo padrão (título da atividade vinculada ou "Sessão livre"). |
| R6 | O seletor de atividade planejada na tela de preparação lista apenas atividades abertas (`planned` ou `in_progress`) agendadas para hoje ou atrasadas, além da opção "Sessão livre", em formato de select. | Atividades concluídas (`completed`) ou canceladas (`cancelled`) não aparecem como opção. |
| R7 | Ao selecionar uma atividade planejada, Objetivo e Curso vinculados a ela são preenchidos automaticamente. | Comportamento automático na tela de preparação. |
| R8 | Ao iniciar o cronômetro com uma atividade em status `planned`, seu status muda para `in_progress`. Ao finalizar e salvar a sessão, o estudante decide (via opção na tela de finalização) se deseja marcar a atividade como `completed` ou mantê-la `in_progress`. | Se o estudante descartar a sessão ou não marcar a conclusão, a atividade não é marcada como `completed`. |
| R9 | Os seletores de Objetivo e Curso na preparação exibem apenas Objetivos com status `active` e Cursos não excluídos. Selecionar um Objetivo filtra os Cursos vinculados a ele; selecionar um Curso vinculado a um Objetivo preenche o Objetivo automaticamente. | Objetivos pausados, concluídos, arquivados ou excluídos não aparecem para iniciar novas sessões. |
| R10 | O tempo de vídeo assistido é opcional, já está contido no tempo efetivo da sessão (não soma ao cronômetro) e não pode exceder o tempo efetivo final da sessão. | Impede salvar e informa que o tempo de vídeo não pode ultrapassar o tempo estudado da sessão. |
| R11 | O desempenho em questões é opcional e informado por "Total de questões resolvidas" e "Questões corretas"; incorretas e percentual de aproveitamento são calculados automaticamente. Questões corretas não pode exceder o total resolvido, e os valores não podem ser negativos. | Impede salvar e exibe mensagem de validação se corretas > total, se houver valor negativo ou se os campos estiverem preenchidos de forma inconsistente. |
| R12 | A marcação "Esta sessão foi uma revisão" é independente do tipo da atividade planejada e alimenta o filtro "Só revisões" e o percentual de revisões no resumo. | Registro independente do tipo de atividade (`lesson`, `reading`, `questions`, `review`, `mock_exam`, `project`, `other`). |
| R13 | Na edição de uma sessão salva, é possível alterar conteúdo estudado, tempo estudado, páginas lidas, tempo de vídeo, questões, marcação de revisão, observações e vínculos (Objetivo, Curso e Atividade), preservando data e horários originais. | As mesmas validações de R3, R10 e R11 se aplicam na edição; os indicadores semanais são recalculados automaticamente. |
| R14 | A exclusão de uma sessão exige confirmação, remove a sessão do histórico e recalcula horas da semana, meta de dias ativos e questões, sem alterar o status da atividade planejada vinculada. | O modal de confirmação informa ao estudante o que será recalculado antes de confirmar a exclusão. |
| R15 | Se um Objetivo, Curso ou Atividade for arquivado ou excluído posteriormente, as sessões já salvas permanecem preservadas no histórico do estudante. | A sessão continua visível no histórico e contabilizada nas horas estudadas. |

## States and transitions

- **Ciclo da sessão de estudo:** `Pronta para iniciar` → `Em andamento` ⇄ `Pausada` → `Finalizada (ainda não salva)` → `Salva` (ou `Descartada`).
- **Sessão salva:** `Salva` → `Salva` (após edição) ou `Excluída`.
- **Atividade planejada vinculada:** `planned` → `in_progress` (ao iniciar cronômetro) → `completed` (opcionalmente ao salvar a sessão).

## Exceptions and edge cases

- **Sair do foco, fechar ou recarregar a página com sessão ativa ou pausada:** o progresso do cronômetro não se perde; o estudante pode retornar à sessão ativa para retomar ou finalizar de onde parou.
- **Descartar sessão antes de salvar:** abre modal de confirmação avisando que o tempo estudado e os dados preenchidos não serão salvos nem atualizarão o resumo da semana.
- **Finalizar com menos de 1 minuto no cronômetro:** abre a tela de finalização, mas exige correção manual para pelo menos 1 minuto antes de salvar, ou descarte da sessão.
- **Sem meta semanal cadastrada:** o card de resumo em `/sessoes` exibe o tempo estudado na semana sem a comparação "de Xh".
- **Sem sessões registradas ou filtro sem resultados:** exibe estado vazio orientando iniciar a primeira sessão ou limpar os filtros aplicados.

## Scope

**In**

- Página inicial `/sessoes` (conforme design atualizado no Paper): resumo (esta semana vs. meta semanal, total no período, média por sessão, % de revisões), botão "Iniciar nova sessão", busca por conteúdo/observação, filtros (período, objetivo, curso, "Só revisões"), lista agrupada por dia e paginação ("Carregar mais sessões").
- Fluxo de cronômetro em modo foco: tela "Pronta para iniciar" (com select de atividade planejada / sessão livre, select de objetivo, select de curso e campo de conteúdo), tela "Em andamento", tela "Pausada" e preservação da sessão ativa ao sair do foco ou recarregar.
- Tela de Finalização da sessão: resumo lateral com correção manual do tempo, formulário de conteúdo estudado, páginas lidas, tempo de vídeo assistido, questões (total resolvidas e corretas com cálculo automático de incorretas e aproveitamento), marcação de revisão, opção para concluir atividade planejada vinculada, observações, salvar e descartar com confirmação.
- Tela de Detalhes da sessão: visualização completa da sessão, painel de impacto nos indicadores da semana, edição da sessão e exclusão com confirmação.

**Out (explicitly)**

| Item | Note |
|---|---|
| Gráfico "Evolução das horas" e link "Ver evolução ->" | Pertencem à futura feature de Progresso (`/progresso`); omitir o link nesta entrega para evitar rota inexistente. |
| Atalhos para iniciar sessão diretamente do Dashboard ou do Planejamento | Podem ser conectados posteriormente; nesta entrega a entrada ocorre por `/sessoes`. |
| Registro retroativo manual de sessão sem passar pelo cronômetro | Não solicitado nesta entrega; sessões nascem do fluxo de cronômetro. |
| Múltiplas sessões simultâneas | Apenas uma sessão ativa por vez por estudante (R1). |
| Atualização da knowledge base para documentar o módulo de Planejamento | Drift identificado na KB; deve ser atualizado via `prj-kb-generator` ou no `prj-ship`. |

## Existing rules checked

| Existing rule | KB source | Effect |
|---|---|---|
| Objetivos possuem status `active`, `paused`, `completed`, `archived` e exclusão lógica (`deleted_at`) | `knowledge/architecture/data.md` | keeps |
| Cursos pertencem opcionalmente a um Objetivo (`goal_id`) e possuem exclusão lógica (`deleted_at`) | `knowledge/architecture/data.md` | keeps |
| Metas de estudo diárias/semanais vivem em `study_goal_history` / `current_study_goals` | `knowledge/architecture/data.md` | keeps |
| Barra lateral já exibe link para `/sessoes`, ainda sem rota registrada | `knowledge/architecture/exports.md` | changes |
| Atividades planejadas possuem status `planned`, `in_progress`, `completed`, `cancelled` e tipos (`lesson`, `reading`, `questions`, `review`, `mock_exam`, `project`, `other`) | `src/features/planning/types.ts` *(drift na KB)* | keeps |

## Critical points and resolutions

| Point | Resolution | Alternatives discarded |
|---|---|---|
| Escopo das telas do Paper | Ciclo completo: `/sessoes` (início/histórico atualizado), cronômetro, finalização/descarte e detalhes/edição/exclusão | Apenas cronômetro + finalização sem histórico; incluir gráfico de evolução de horas |
| Seleção de atividade planejada | Select (dropdown) com atividades abertas de hoje/atrasadas + "Sessão livre", evitando poluição visual quando há muitas atividades | Chips horizontais na tela de preparação; iniciar sem integração com Planejamento |
| Status da atividade planejada | Muda `planned` → `in_progress` ao iniciar; conclusão (`completed`) é opção do usuário ao finalizar e salvar | Concluir automaticamente sempre ao finalizar; não atualizar status da atividade |
| Sessão ativa ao sair do foco ou recarregar | Apenas 1 sessão ativa por vez, preservada para o usuário retomar ou finalizar de onde parou | Cancelar ou descartar sessão ao sair da tela |
| Formato de questões e regra de vídeo | Total resolvidas + corretas (incorretas e % automáticos, corretas <= total); tempo de vídeo já está contido no tempo da sessão e <= tempo final | Digitar certas e erradas separadamente; somar tempo de vídeo ao cronômetro |
| Limites de tempo e correção manual | Mínimo 1 min, máximo 24h; correção altera tempo efetivo salvo e preserva horários originais e pausas | Permitir salvar 0 min; recalcular horários de início/término |

## Unconfirmed assumptions

- Nenhuma. Todas as decisões de negócio e escopo foram confirmadas durante o refinamento.

## Parked technical items

- Atualizar a knowledge base (`knowledge/architecture/`) para refletir o módulo de Planejamento/Atividades já existente em `src/features/planning/` (drift identificado durante o refinamento).

## Not applicable

- **Notifications:** a feature não envia notificações externas (e-mail, push ou lembretes); todos os avisos acontecem diretamente na interface.
- **External constraints:** não há restrições externas de regulação, políticas de terceiros ou dependências de outras equipes aplicáveis a esta feature.
