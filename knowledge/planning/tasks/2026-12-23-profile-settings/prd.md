# PRD: Perfil e configurações

> Written by `prj-spec-refine` after the user confirms the final summary. Business only: what and why, never how.
> Status: `confirmed` · Date: 2026-12-23 · Task: `knowledge/planning/tasks/2026-12-23-profile-settings/`

## Summary

Tela única de Perfil e configurações para que usuários autenticados da Mira visualizem seu resumo de estudos, editem seus dados pessoais (nome, foto e fuso horário), atualizem suas metas de estudo preservando o histórico passado e possam excluir permanentemente sua conta.

**Success measure:** Um usuário autenticado consegue acessar a tela pelo rodapé da barra lateral, atualizar nome/foto/fuso horário e metas de estudo com feedback imediato e reflexo consistente na barra lateral e nas métricas futuras (sem alterar semanas passadas no Progresso), ou encerrar permanentemente sua conta após confirmar a senha atual.

## Main flow

1. O usuário autenticado clica no card do seu perfil no rodapé da barra lateral (**Perfil e configurações**).
2. O sistema abre a tela única **Perfil e configurações**, exibindo no topo o **card de resumo** (avatar ou iniciais, nome completo, e-mail, "Membro desde [mês] de [ano]", total estudado, sessões concluídas e maior sequência) seguido pelas seções **Informações pessoais**, **Metas de estudo** e **Segurança e conta**.
3. **Foto de perfil:** o usuário aciona **Alterar foto de perfil** para enviar ou trocar uma imagem (JPG, PNG ou WebP até 2 MB) ou opta por remover a foto atual; a alteração é salva imediatamente e atualiza o avatar no card de resumo e na barra lateral (voltando às iniciais em caso de remoção).
4. **Informações pessoais:** o usuário edita **Nome completo** e/ou **Fuso horário** (mantendo **E-mail** apenas para visualização) e clica em **Salvar alterações**; o sistema valida, salva, exibe confirmação e atualiza o nome imediatamente no card de resumo e na barra lateral.
5. **Metas de estudo:** o usuário edita **Meta semanal de horas**, **Meta semanal de dias** e **Meta diária de horas** e clica em **Salvar metas**; o sistema valida os limites, registra uma nova versão das metas válida a partir da alteração (sem alterar métricas de semanas anteriores no Progresso) e exibe confirmação.
6. **Exclusão de conta:** na seção **Segurança e conta**, o usuário clica em **Excluir conta**; o sistema abre o modal **Excluir sua conta?** avisando que a ação é irreversível e listando os dados que serão apagados (objetivos, cursos, atividades e total real de sessões e tempo estudado). O usuário digita sua senha atual e clica em **Sim, excluir conta permanentemente** (ou **Manter minha conta** para cancelar). Validada a senha, o sistema remove permanentemente a conta e todos os dados vinculados, encerra a sessão imediatamente e redireciona para `/login`.

## Actors and permissions

| Actor | Can | Cannot |
|---|---|---|
| Usuário autenticado (dono da conta) | Acessar a tela; ver resumo de estudos e e-mail; enviar, trocar e remover a própria foto; editar próprio nome completo, fuso horário e metas de estudo; excluir permanentemente a própria conta mediante confirmação de senha atual | Editar o e-mail; alterar senha; configurar lembretes ou preferências de exibição; ver, editar ou excluir dados de outros usuários |
| Visitante (não autenticado) | — | Acessar a tela ou executar qualquer ação de perfil/configurações |

## Business rules

| ID | Rule | When violated |
|---|---|---|
| R1 | Apenas o usuário autenticado acessa a tela e opera exclusivamente sobre os dados da própria conta. | Visitante sem sessão é redirecionado para `/login`; tentativas sobre dados de terceiros são bloqueadas sem expor dados. |
| R2 | **Nome completo** é obrigatório (desconsiderando espaços nas pontas) e deve ter entre 2 e 100 caracteres. | O salvamento de Informações pessoais é bloqueado e uma mensagem de erro de validação em português é exibida no campo. |
| R3 | **E-mail** é somente leitura nesta tela. | O campo permanece bloqueado para edição e nenhuma alteração de e-mail é aceita. |
| R4 | **Fuso horário** deve ser um fuso horário válido selecionado pelo usuário, iniciando preenchido com o valor atual do perfil. | O salvamento é bloqueado com mensagem de erro no campo. |
| R5 | A **foto de perfil** aceita apenas JPG, PNG ou WebP até 2 MB, com opções de enviar, trocar e remover, salvando imediatamente; sem foto, exibem-se as iniciais do nome. | Arquivo com formato inválido ou maior que 2 MB é rejeitado com mensagem de erro clara em português, preservando a foto ou iniciais anteriores. |
| R6 | **Metas de estudo** exigem valores positivos válidos dentro dos mesmos limites do Onboarding (Meta semanal de dias entre 1 e 7; Meta diária de horas e Meta semanal de horas maiores que zero e coerentes). | O salvamento de Metas de estudo é bloqueado com mensagem de validação no campo inválido. |
| R7 | Salvar **Metas de estudo** registra uma nova versão válida daqui para frente, sem alterar cálculos nem métricas de semanas anteriores no módulo de Progresso. | Em caso de falha ao registrar a nova versão, nenhuma mudança parcial é aplicada e o usuário recebe mensagem de erro para tentar novamente. |
| R8 | **Informações pessoais** e **Metas de estudo** salvam de forma independente; foto de perfil salva imediatamente. Alterações de nome e foto refletem imediatamente no card de resumo e na barra lateral. | Em caso de erro ao salvar uma seção, os valores digitados permanecem no formulário com mensagem de erro em português, sem afetar a outra seção. |
| R9 | O **card de resumo** calcula **Total estudado**, **Sessões** e **Maior sequência** (maior número de dias consecutivos com ao menos uma sessão concluída) considerando apenas sessões concluídas ativas, e exibe "Membro desde [mês] de [ano]" a partir da criação do perfil. Sem sessões concluídas, exibe `0h`, `0` e `0 dias`. | Se houver falha ao carregar os indicadores, o usuário recebe feedback de erro sem corromper os dados de edição da tela. |
| R10 | A exclusão de conta exige confirmação explícita no modal **Excluir sua conta?**, com exibição do aviso de irreversibilidade, resumo dos dados afetados (apenas módulos existentes: objetivos, cursos, atividades e sessões/tempo estudado) e validação da **senha atual**. | Se a senha estiver vazia ou incorreta, a exclusão é bloqueada e uma mensagem de erro é exibida no próprio modal, mantendo a conta intacta. |
| R11 | Confirmada a senha atual, a conta e todos os dados vinculados (perfil, foto de perfil, objetivos, cursos, capas de cursos, atividades, sessões — incluindo eventual sessão em andamento ou pausada —, histórico de metas e configurações) são excluídos permanentemente e de forma imediata, sem recuperação; a sessão é encerrada e o usuário é redirecionado para `/login`. | Em caso de falha na exclusão, o sistema informa o erro no modal sem encerrar falsamente a conta, permitindo nova tentativa. |
| R12 | Controles fora de escopo presentes no mockup do Paper — seção **Preferências**, campo **Foco atual** e botão **Alterar senha** — não são exibidos nesta entrega. | Nenhum controle inativo, sem efeito ou fora de escopo aparece na interface. |

## States and transitions

- **Foto de perfil:** `Sem foto (iniciais)` → (enviar imagem válida) → `Com foto` → (trocar imagem válida) → `Com foto` / (remover foto) → `Sem foto (iniciais)`.
- **Formulários por seção (Informações pessoais / Metas de estudo):** `Carregando` → `Pronto` → `Editado` → `Salvando` → `Salvo (feedback)` ou `Erro (mantém dados para nova tentativa)`.
- **Exclusão de conta:** `Conta ativa` → (clicar em Excluir conta) → `Modal de confirmação aberto` → (clicar em Manter minha conta / fechar) → `Conta ativa`; ou (informar senha e confirmar) → `Validando e excluindo` → `Erro no modal` (senha inválida/falha) ou `Conta excluída permanentemente + sessão encerrada` → redirecionado para `/login`.

## Exceptions and edge cases

- **Usuário sem sessões concluídas:** card de resumo exibe `0h`, `0` e `0 dias`; texto do modal de exclusão mostra corretamente `0 sessões` sem quebrar formatação.
- **Sessão de estudo em andamento ou pausada durante exclusão da conta:** a sessão ativa também é apagada definitivamente com a conta.
- **Usuário sem metas cadastradas ainda (caso excepcional):** os campos de metas abrem sem erro e o primeiro salvamento cria o registro inicial de metas.
- **Salvar metas sem alterar nenhum valor:** evitar gerar histórico duplicado desnecessário ou sinalizar claramente que não há alterações pendentes.
- **Cancelar o modal de exclusão** (botão "Manter minha conta", fechar ou Esc): fecha o modal, limpa o campo de senha e mantém a conta intacta.
- **Falha no envio ou remoção de foto / erro de rede ao salvar:** mantém estado anterior e exibe mensagem clara em português.
- **Sessão expirada durante uso da tela:** exibe erro apropriado ou redireciona para `/login` sem corromper dados.

## Scope

**In**

- Tela única **Perfil e configurações** acessível pelo rodapé da barra lateral.
- Card de resumo do perfil (avatar/iniciais, nome, e-mail, data de entrada, total estudado, sessões concluídas e maior sequência).
- Upload, troca e remoção de foto de perfil (JPG, PNG, WebP até 2 MB).
- Seção **Informações pessoais**: edição de Nome completo e Fuso horário; E-mail somente leitura.
- Seção **Metas de estudo**: edição de Meta semanal de horas, Meta semanal de dias e Meta diária de horas, com versionamento prospectivo.
- Seção **Segurança e conta**: exclusão definitiva de conta com modal de confirmação por senha atual.

**Out (explicitly)**

| Item | Note |
|---|---|
| Lembretes diários e resumo semanal por e-mail | Sistema de notificações ainda não implementado no produto; volta quando notificações existirem. |
| Preferências de exibição (incluindo "Exibir Cantinho da Vergonha no Dashboard") | Dashboard ainda é provisório e não há preferências consumidas nas telas atuais; volta em entrega futura. |
| Alteração de senha | Adiada explicitamente para entrega futura. |
| Alteração de e-mail | Fora desta entrega, seguindo a mesma linha do adiamento de alteração de senha. |
| Campo "Foco atual (opcional)" (do Paper) | Não existe no modelo atual de perfil; deixado de fora nesta entrega. |
| Substituição de "Meta diária de horas" por "Mínimo por dia válido" (do Paper) | Mantido o modelo atual de 3 metas usado no Onboarding e no Progresso. |
| Menção a "biblioteca" no texto do modal de exclusão (do Paper) | Módulo de biblioteca ainda não existe no produto. |
| Botão "Sair da conta" dentro do conteúdo da página | Permanece apenas na barra lateral, conforme o Paper. |

## Existing rules checked

| Existing rule | KB source | Effect |
|---|---|---|
| Perfil (`public.profiles`) guarda `full_name`, `avatar_path`, `timezone` e `created_at` | `knowledge/architecture/data.md § Profile` | keeps |
| Metas de estudo (`daily_hours_goal`, `weekly_days_goal`, `weekly_hours_goal`) são versionadas em `study_goal_history` (`current_study_goals` / `set_study_goals`) | `knowledge/architecture/data.md § StudyGoalHistory`, `§ Database RPCs` e `knowledge/glossary/terms.md § Study Goals` | keeps |
| Progresso calcula histórico semanal usando `study_goal_history` e sessões concluídas | `knowledge/glossary/terms.md § Progress` | keeps |
| Sessões de estudo, objetivos, cursos e atividades usam soft-delete no fluxo normal; capas de cursos ficam no storage `course-covers` | `knowledge/architecture/data.md § Goal`, `§ Course`, `§ Activity`, `§ StudySession` e `knowledge/architecture/dependencies.md § Datastores` | changes — na exclusão definitiva de conta, todos os registros e arquivos vinculados são apagados permanentemente, inclusive eventual sessão ativa |
| `user_settings` armazena `display_prefs` e `notification_prefs` (1:1 com `profiles`) | `knowledge/architecture/data.md § UserSettings` | keeps — não editado nesta entrega; removido junto com a conta se excluída |
| Rotas autenticadas rodam sob `PrivateRoute` no `AppLayout` e autenticação/sessão usa Supabase Auth | `knowledge/architecture/exports.md § UI routes` e `knowledge/architecture/dependencies.md § Third-party APIs` | keeps — adiciona nova rota autenticada e reutiliza validação de senha e encerramento de sessão |

## Critical points and resolutions

| Point | Resolution | Alternatives discarded |
|---|---|---|
| Estrutura das telas | Tela única **Perfil e configurações**, conforme Paper, acessível pelo rodapé da barra lateral | Duas telas separadas (`/perfil` e `/configuracoes`) |
| Campos de Informações pessoais (Paper vs. base atual) | Usar apenas os campos já existentes na base: Nome completo, E-mail (somente leitura) e Fuso horário | Incluir "Foco atual (opcional)" junto com Fuso horário; ou seguir apenas o Paper omitindo Fuso horário |
| Campos de Metas de estudo (Paper vs. base atual) | Manter os 3 campos do Onboarding e Progresso (Meta semanal de horas, Meta semanal de dias e Meta diária de horas) com versionamento prospectivo | Substituir Meta diária de horas por "Mínimo por dia válido (minutos)" conforme Paper |
| Seção Preferências e botão Alterar senha | Ocultar completamente ambos os blocos nesta entrega | Exibir controles desabilitados ou liberar já o toggle do Dashboard provisório |
| Ações de conta e exclusão | Incluir exclusão definitiva e imediata da conta com modal de confirmação por senha atual (citando apenas módulos existentes); manter "Sair da conta" apenas na barra lateral | Apenas "Sair da conta" sem exclusão; ou desativação temporária com período de recuperação |

## Unconfirmed assumptions

- **Caminho exato da rota da tela única** (ex.: `/perfil` ou `/configuracoes`): não especificado explicitamente; o `prj-design` não deve tratá-lo como já decidido pelo usuário.

## Parked technical items

- Versionamento de metas de estudo via inserção de nova linha na tabela de histórico (`study_goal_history` / `set_study_goals`) para preservar métricas de semanas anteriores.

## Not applicable

- **Notifications:** lembretes diários e resumos por e-mail estão explicitamente fora de escopo nesta entrega, e as operações de edição de perfil/metas e exclusão de conta não disparam notificações externas.
- **External constraints:** não há integrações externas ou dependências de outras equipes além das próprias regras do produto.
