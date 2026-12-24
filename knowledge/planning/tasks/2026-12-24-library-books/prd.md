# PRD: Minha Biblioteca

> Written by `prj-spec-refine` after the user confirms the final summary. Business only: what and why, never how.
> Status: `confirmed` · Date: 2026-12-24 · Task: `knowledge/planning/tasks/2026-12-24-library-books/`

## Summary

Módulo **Minha biblioteca** na Mira para que estudantes cadastrem, organizem e acompanhem livros em estantes (`Quero ler`, `Lendo`, `Já li`), com progresso de leitura, capas, avaliação pessoal, anotações, vínculo opcional a objetivos/cursos, integração automática de páginas lidas com sessões de estudo e acompanhamento de evolução da leitura em Progresso.

**Success measure:** o usuário consegue cadastrar livros, acompanhar progresso por página (manualmente ou via sessões de estudo vinculadas), navegar entre livros, objetivos e cursos relacionados e visualizar sua evolução de páginas lidas em `/progresso`, sem perder consistência de dados ao editar ou excluir registros.

## Main flow

1. O usuário acessa **Biblioteca** na barra lateral e visualiza o resumo (`total de livros · livros em leitura`), filtros por estante (`Todos`, `Quero ler`, `Lendo`, `Já li`), busca por título ou autor, filtro opcional por Objetivo/Curso e as estantes agrupadas (`Lendo`, `Quero ler`, `Já li`).
2. O usuário clica em **Adicionar livro** (no cabeçalho ou no card ao final de `Quero ler`), preenche Título, Estante e os campos opcionais (Autor, Total de páginas, Capa ou cor da capa padrão, Objetivo e/ou Curso vinculados, datas opcionais e Descrição) e salva.
3. Ao clicar em um livro, abre a tela de **Detalhes do livro**, onde pode alternar rapidamente a estante, atualizar a página atual, marcar como concluído, avaliar de 1 a 5 estrelas (ou limpar a nota), editar/salvar anotações livres, editar informações ou remover o livro (mediante confirmação).
4. Nas telas de **Detalhes do objetivo** e **Detalhes do curso**, o usuário visualiza uma seção com os livros vinculados e pode navegar diretamente para os detalhes de cada livro.
5. Ao iniciar ou finalizar uma **Sessão de estudo**, o usuário pode vincular opcionalmente um livro; ao concluir a sessão com `páginas lidas > 0`, as páginas são somadas automaticamente ao progresso do livro (e eventuais edições ou exclusões posteriores dessa sessão ajustam a diferença no livro).
6. Em **Progresso** (aba *Consistência e evolução*), o usuário acompanha o bloco **Evolução da leitura** com gráfico de páginas lidas por semana no período selecionado, total de páginas lidas e livros concluídos no período.

## Actors and permissions

| Actor | Can | Cannot |
|---|---|---|
| Usuário autenticado (com onboarding concluído) | Criar, listar, buscar, filtrar, visualizar, editar e remover os próprios livros; enviar, trocar ou remover capas dos próprios livros; vincular livros aos próprios objetivos, cursos e sessões; visualizar sua própria evolução de leitura | Acessar, editar ou remover livros, capas ou dados de leitura de outros usuários |
| Usuário não autenticado | — | Acessar `/biblioteca` ou qualquer tela do módulo (redirecionado para `/login`) |

## Business rules

| ID | Rule | When violated |
|---|---|---|
| R1 | Apenas **Título** e **Estante** (`Quero ler`, `Lendo` ou `Já li`, padrão `Quero ler`) são obrigatórios no cadastro e edição de livro; Autor, Total de páginas, Capa, Descrição, Objetivo, Curso e datas são opcionais. | O envio do formulário é bloqueado com mensagem de validação em português indicando o campo obrigatório. |
| R2 | **Total de páginas**, quando informado, deve ser um inteiro maior que zero. **Página atual** deve ser um inteiro `>= 0` e, quando houver Total de páginas, `<= Total de páginas`. | O campo exibe mensagem de validação em português e não salva o valor inválido. |
| R3 | Sem **Total de páginas** preenchido, o livro ainda permite registrar a página atual (ex.: `pág. 42`), mas não exibe barra nem percentual de progresso até que o total seja informado. | Exibe apenas a página atual sem barra/percentual; ao preencher o total depois, barra e percentual passam a ser calculados automaticamente. |
| R4 | Upload de imagem de capa é opcional e aceita JPG, PNG ou WebP até 2 MB, podendo ser trocado ou removido. Sem imagem enviada, o livro exibe um **ícone padrão de livro** sobre uma **cor escolhida pelo usuário** (com cor padrão pré-selecionada). | Arquivos fora do formato ou acima de 2 MB são rejeitados com mensagem clara em português, mantendo a capa anterior. |
| R5 | **Datas manuais**: data de início pode ser informada/editada em `Lendo` ou `Já li`; data de conclusão pode ser informada/editada em `Já li` e, quando ambas preenchidas, deve ser `>= data de início`. | Data de conclusão anterior à data de início bloqueia o salvamento com mensagem de erro em português. |
| R6 | **Transições automáticas**: (a) mover para `Lendo`, ou informar página `> 0` estando em `Quero ler`, move para `Lendo` e preenche data de início com hoje se vazia; (b) clicar em "Marcar como concluído", mover para `Já li`, ou atingir o total de páginas, move para `Já li`, preenche data de conclusão com hoje (e início com hoje se vazia) e iguala página atual ao total (quando houver); (c) voltar de `Já li` para `Lendo` limpa a data de conclusão e mantém início e página atual; (d) voltar para `Quero ler` limpa datas e zera a página atual. | As atualizações de estante, datas e página ocorrem de forma consistente e imediata na tela. |
| R7 | **Avaliação pessoal** de 1 a 5 estrelas é opcional e editável em qualquer estante, podendo ser removida (clicando novamente na estrela selecionada). **Anotações livres** são opcionais e salvas via ação explícita ("Salvar anotações"). | Feedback visual confirma salvamento ou exibe mensagem de erro em português caso falhe. |
| R8 | **Ordenação nas estantes**: `Lendo` por atualização mais recente; `Quero ler` por cadastro mais recente; `Já li` por data de conclusão mais recente. Busca filtra por título ou autor (sem diferenciar maiúsculas/minúsculas). | Listagem vazia por falta de resultados exibe estado vazio apropriado (ou sugestão de adicionar livro). |
| R9 | **Vínculo com Objetivo e Curso**: um livro pode se vincular opcionalmente a um Objetivo e/ou a um Curso do mesmo usuário. Ao escolher um Curso vinculado a um Objetivo, o Objetivo correspondente é preenchido automaticamente. Livros vinculados aparecem nos detalhes do livro, como filtro na Biblioteca e em uma seção dedicada nas telas de **Detalhes do objetivo** e **Detalhes do curso**. | Apenas objetivos e cursos pertencentes ao usuário ficam disponíveis para seleção; livros sem vínculo continuam válidos na biblioteca. |
| R10 | **Integridade na exclusão/arquivamento de Objetivo ou Curso**: excluir um Objetivo ou Curso vinculado mantém o livro intacto na biblioteca apenas removendo o vínculo. Arquivar um Objetivo mantém o vínculo visível no livro. | O livro nunca é excluído em cascata quando um objetivo ou curso é removido. |
| R11 | **Integração com Sessões de estudo**: ao iniciar ou finalizar uma sessão, o usuário pode selecionar opcionalmente um livro não excluído (priorizando `Lendo` e `Quero ler` no topo; se o livro tiver Objetivo/Curso vinculado, pode sugerir/preencher quando vazios). Ao concluir a sessão com `páginas lidas > 0`, as páginas somam à página atual do livro (com teto no total de páginas, se houver) e aplicam as transições da R6. | O usuário vê o progresso do livro atualizado automaticamente ao retornar à biblioteca ou detalhes do livro. |
| R12 | **Sincronização em edição/exclusão de sessão vinculada**: editar `páginas lidas` de uma sessão concluída vinculada a um livro aplica a diferença (`novo - anterior`) à página atual do livro (limitado entre `0` e o total de páginas, se houver). Trocar ou remover o livro da sessão, ou excluir a sessão concluída, desconta as páginas dessa sessão do livro anterior (e soma no novo, se houve troca). Se o ajuste para cima atingir o total, promove para `Já li` (R6); se um ajuste para baixo deixar a página abaixo do total em um livro `Já li`, volta para `Lendo` e limpa a data de conclusão (se zerar, mantém `Lendo` com página `0`). | O progresso do livro reflete edições ou remoções de sessões vinculadas sem apagar avanços manuais independentes. |
| R13 | **Exclusão de livro e exclusão de conta**: remover um livro exige confirmação explícita ("Remover este livro?"), remove o livro, seu progresso, anotações e capa da biblioteca, mas preserva intactas no histórico todas as sessões concluídas que o referenciavam (sem o vínculo). Excluir a conta em `/perfil` remove permanentemente todos os livros e capas enviadas do usuário. | A remoção de livro pede confirmação; após confirmar, o livro some da biblioteca e das seções de objetivo/curso, sem quebrar o histórico de sessões. |
| R14 | **Evolução da leitura em `/progresso`**: a aba *Consistência e evolução* exibe um bloco **Evolução da leitura** com gráfico semanal de páginas lidas no período selecionado (considerando sessões de estudo concluídas no período) e indicadores de total de páginas lidas e livros concluídos no período (pela data de conclusão). | Quando não houver páginas registradas ou livros concluídos no período, o bloco exibe estado vazio informativo. |

## States and transitions

Estados (estantes) do livro: `Quero ler` · `Lendo` · `Já li`.

- `Quero ler` → `Lendo`: seleção manual de estante, atualização manual de página `> 0`, ou conclusão de sessão vinculada com `páginas lidas > 0` (preenche `data de início` com hoje se vazia).
- `Quero ler` ou `Lendo` → `Já li`: seleção manual de estante, clique em "Marcar como concluído", página atual atingir `total de páginas` (manual ou via sessão) (preenche `data de conclusão` com hoje, `data de início` com hoje se vazia, e iguala página ao total quando houver).
- `Já li` → `Lendo`: seleção manual de estante ou redução de página abaixo do total após edição/exclusão de sessão vinculada (limpa `data de conclusão`, mantém `data de início` e página atual).
- `Lendo` ou `Já li` → `Quero ler`: seleção manual de estante (limpa `data de início`, `data de conclusão` e zera página atual).

## Exceptions and edge cases

- **Total de páginas reduzido na edição** abaixo da página atual já registrada: limitar a página atual ao novo total (e aplicar regra de conclusão da R6 se igualar ao total).
- **Livro excluído após ter sido vinculado a sessões**: sessões concluídas permanecem no histórico e continuam contabilizando suas páginas lidas em `/progresso`, apenas sem exibir vínculo ativo com o livro removido.
- **Sessão vinculada a livro sem total de páginas**: soma/subtrai `páginas lidas` normalmente com piso `0` e sem teto; não promove automaticamente para `Já li`.
- **Atualizações manuais de página fora de sessões**: atualizam o progresso do livro, mas não entram no gráfico semanal por data em `/progresso` (que usa datas de sessões concluídas).
- **Falha de rede ou envio de capa**: exibir mensagem amigável em português sem perder o preenchimento do formulário.

## Scope

**In**

- Tela **Minha biblioteca** (resumo, busca, filtros por estante e por objetivo/curso, estantes `Lendo`, `Quero ler`, `Já li` com ordenação definida e estados vazios).
- Tela **Detalhes do livro** (capa, seletor de estante, datas, progresso de leitura com atualização direta de página, descrição, avaliação 1–5 estrelas removível, anotações livres com botão de salvar, vínculo objetivo/curso, marcar como concluído, editar e remover).
- Modal **Adicionar / Editar livro** (campos obrigatórios/opcionais, upload/remoção de capa ou escolha de cor com ícone padrão de livro, vínculo objetivo/curso, datas manuais opcionais).
- Modal **Confirmar exclusão de livro**.
- Seção **Livros vinculados** nas telas existentes de **Detalhes do objetivo** e **Detalhes do curso**.
- Vínculo opcional de livro nas **Sessões de estudo** (início, finalização, edição e exclusão) com sincronização de páginas lidas.
- Bloco **Evolução da leitura** na aba *Consistência e evolução* de `/progresso`.
- Inclusão de livros e capas na exclusão permanente de conta (`/perfil`).

**Out (explicitly)**

| Item | Note |
|---|---|
| Busca/importação automática por ISBN ou API externa (ex.: Google Books) | Fica para uma fase futura; cadastro é manual nesta entrega. |
| Vínculo de livros com Atividades do Planejamento (`/planejamento`) | Fora desta entrega para manter o foco em Biblioteca, Objetivos, Cursos, Sessões e Progresso. |
| Reordenação manual (drag-and-drop) nas estantes | Ordenação automática por estante atende esta entrega. |
| Controle de múltiplas releituras do mesmo livro | Fora desta entrega; cada livro mantém um ciclo de leitura ativo. |
| Metas específicas de leitura (ex.: X livros por ano / páginas por dia) | Fora desta entrega; `/progresso` exibe evolução sem meta dedicada de leitura. |
| Exportação de anotações (PDF/Markdown) | Fora desta entrega. |

## Existing rules checked

| Existing rule | KB source | Effect |
|---|---|---|
| `Goals` possuem soft delete (`deleted_at`), status (`active \| paused \| completed \| archived`) e tela de detalhes em `/objetivos/:goalId` | `knowledge/architecture/data.md § Goal`, `exports.md § UI routes` | changes |
| `Courses` possuem vínculo opcional a `Goal`, capa em Storage com fallback visual, soft delete e tela de detalhes em `/cursos/:courseId` | `knowledge/architecture/data.md § Course`, `dependencies.md § Datastores` | changes |
| `StudySessions` já registram `pages_read`, vinculam-se opcionalmente a `Goal`/`Course`/`Activity`, suportam edição e exclusão lógica | `knowledge/architecture/data.md § StudySession` | changes |
| `Progress` (`/progresso`) consolida sessões concluídas por semanas Domingo–Sábado nas abas *Consistência e evolução* e *Desempenho e relatórios* | `knowledge/glossary/terms.md`, `exports.md § UI routes` | changes |
| `delete-account` remove arquivos do Storage (`avatars`, `course-covers`) e todos os registros do usuário no banco | `knowledge/architecture/data.md § Account Deletion`, `exports.md § Edge Functions` | changes |
| `Activities` (`/planejamento`) possuem tipo `reading` vinculado a objetivo/curso | `knowledge/architecture/data.md § Activity` | keeps |

## Critical points and resolutions

| Point | Resolution | Alternatives discarded |
|---|---|---|
| Conexão com outros módulos da Mira | Vínculo opcional com Objetivo/Curso (incluindo seção nas telas de detalhes) + integração com Sessões de estudo somando páginas lidas + evolução da leitura em `/progresso` | Biblioteca totalmente independente; vínculo apenas com Objetivo/Curso sem Sessões |
| Obrigatoriedade de campos e progresso sem total | Apenas Título e Estante obrigatórios; sem total de páginas exibe página atual sem barra/percentual | Exigir Autor e Total de páginas obrigatórios |
| Transições entre estantes e datas | Transições automáticas de estante, datas e página atual com opção de editar datas manualmente | Exigir atualização manual separada de estante, datas e páginas |
| Capa padrão sem imagem enviada | Ícone padrão de livro + cor escolhida pelo usuário | Escolha manual de ícone e cor; capa totalmente automática sem escolha de cor |
| Edição/exclusão de sessão vinculada a livro | Aplicar diferença (`novo - anterior`) ao editar, descontar ao trocar/remover livro ou excluir sessão, e reverter `Já li → Lendo` se ficar abaixo do total | Manter livro independente após conclusão inicial da sessão |
| Fonte de dados da evolução da leitura em `/progresso` | Páginas lidas de sessões concluídas (gráfico semanal) + livros concluídos no período na aba *Consistência e evolução* | Criar histórico datado de atualizações manuais fora de sessões; colocar na aba de relatórios |

## Unconfirmed assumptions

Nenhuma — todos os pontos críticos e complementares foram confirmados nas rodadas.

## Parked technical items

Nenhum item técnico foi estacionado durante o refinamento.

## Not applicable

- **Notifications**: não há envio de alertas, e-mails ou lembretes previstos para o módulo.
- **External constraints**: produto single-user sem integração com terceiros ou requisitos regulatórios específicos nesta entrega.
