# PRD: Modo Escuro e Claro

> Written by `prj-spec-refine` after the user confirms the final summary. Business only: what and why, never how.
> Status: `confirmed` · Date: 2026-12-26 · Task: `knowledge/planning/tasks/2026-12-26-dark-light-mode/`

## Summary

Permitir que usuários da Mira alternem entre modo claro e modo escuro para estudar e navegar com maior conforto visual em toda a plataforma.

**Success measure:** O usuário consegue alternar entre modo claro e modo escuro a qualquer momento sem perder o contexto da tela, a preferência é preservada ao recarregar a página e sincronizada entre dispositivos ao fazer login, e todas as telas, textos, badges e gráficos permanecem legíveis e confortáveis nos dois modos.

## Main flow

1. O usuário autenticado acessa qualquer tela com a barra lateral e clica no atalho rápido de tema, ou abre `/perfil` e seleciona **Claro** ou **Escuro** na seção de Aparência.
2. A interface muda imediatamente para o tema escolhido em toda a aplicação, sem recarregar a página nem interromper a tarefa em andamento.
3. A preferência é lembrada no dispositivo atual e salva na conta do usuário (`user_settings.display_prefs`).
4. Ao recarregar a página, abrir novamente a Mira naquele dispositivo ou fazer login em outro dispositivo, a interface é exibida diretamente no tema escolhido.

## Actors and permissions

| Actor | Can | Cannot |
|---|---|---|
| Usuário autenticado | Alternar entre Claro e Escuro pelo atalho rápido na barra lateral ou pela seção de Aparência em `/perfil`; ter sua escolha sincronizada na própria conta. | Alterar o tema de outro usuário; escolher um tema diferente de Claro ou Escuro. |
| Visitante (não autenticado) | Visualizar as telas públicas no último tema ativo naquele dispositivo (ou Claro por padrão, no primeiro acesso). | Alterar o tema nas telas públicas ou gravar preferência em uma conta. |

## Business rules

| ID | Rule | When violated |
|---|---|---|
| R1 | A Mira oferece exatamente dois temas: **Claro** e **Escuro**, sendo **Claro** o padrão inicial para quem nunca escolheu. | Se a conta ou o dispositivo não tiver tema salvo (ou tiver um valor inválido), a interface exibe o modo Claro sem erro. |
| R2 | O controle de tema fica disponível em dois lugares para usuários autenticados: na seção de Aparência em `/perfil` e em um atalho rápido na barra lateral, sempre refletindo o mesmo estado. | Ao trocar em um ponto, o outro atualiza imediatamente sem exigir recarregamento. |
| R3 | O tema ativo aplica-se a 100% das telas da Mira: públicas (`/login`, `/signup`, `/verificar-email`, `/auth/callback`), `/onboarding`, telas do app principal, cronômetro em modo foco (`/sessoes/nova`) e gráficos (`/progresso`). | Nenhuma tela pode exibir superfícies em claro inesperado quando o modo Escuro estiver ativo (ou vice-versa). |
| R4 | A escolha de tema é persistida tanto na conta do usuário (`user_settings.display_prefs`) quanto no dispositivo atual. | Ao abrir a Mira antes do login, o dispositivo já usa o último tema lembrado; ao entrar na conta, a preferência da conta prevalece sobre a do dispositivo e atualiza a lembrança local. |
| R5 | Ao sair da conta (logout), o dispositivo mantém o último tema ativo. | A transição para `/login` ocorre sem troca brusca de brilho/cor. |
| R6 | O modo escuro preserva a identidade visual acolhedora da Mira (superfícies escuras quentes, sem preto puro agressivo) e mantém intactas as cores de capa escolhidas pelo usuário em cursos e livros. | Textos, badges, gráficos e bordas ao redor das capas mantêm contraste confortável e legível nos dois modos. |

## States and transitions

- **Estados:** `Claro` (padrão) e `Escuro`.
- **Transições:** `Claro` ↔ `Escuro` por ação do usuário (atalho rápido na barra lateral ou controle em `/perfil`); ou atualização automática ao autenticar quando a conta possui um tema diferente do lembrado no dispositivo.

## Exceptions and edge cases

- **Falha de rede/servidor ao salvar na conta:** A troca acontece imediatamente na tela, fica mantida no dispositivo atual e o usuário vê um aviso discreto informando que não foi possível sincronizar a preferência na conta naquele momento.
- **Login em dispositivo usado por outro usuário ou com tema diferente:** A preferência salva na conta autenticada prevalece e passa a ser a lembrança daquele dispositivo. Se a conta recém-autenticada ainda não tiver tema salvo, adota o padrão **Claro**.
- **Primeiro acesso em dispositivo limpo (sem login):** A aplicação abre no padrão **Claro**.
- **Troca durante sessão de estudo ou formulário aberto:** A mudança de tema não interrompe o cronômetro nem limpa dados digitados em formulários.

## Notifications

Apenas aviso discreto na tela em caso de falha ao sincronizar a preferência na conta (nenhuma notificação por e-mail ou push; nenhum aviso intrusivo quando salva com sucesso).

## Scope

**In**

- Modo Claro e modo Escuro em 100% das telas da Mira (incluindo telas públicas, onboarding, modo foco e gráficos).
- Seção de Aparência em `/perfil` para escolha entre Claro e Escuro.
- Atalho rápido na barra lateral para alternar entre Claro e Escuro.
- Persistência no dispositivo e sincronização na conta (`user_settings.display_prefs`), com tratamento de falha de sincronização.
- Adaptação visual de superfícies, textos, badges, gráficos e contraste ao redor de capas personalizadas de cursos/livros.

**Out (explicitly)**

| Item | Note |
|---|---|
| Modo "Sistema" (acompanhar tema do dispositivo) | Decisão explícita do usuário: apenas Claro e Escuro nesta entrega. |
| Agendamento automático por horário do dia | Complexidade fora do objetivo atual. |
| Temas extras ou modo alto contraste | Pode ser avaliado em uma fase futura. |
| Escolha de tema durante o fluxo de onboarding | Mantém o onboarding enxuto; usuário começa no Claro e altera quando quiser. |
| Botão de troca de tema nas telas públicas (`/login`, `/signup`, `/verificar-email`) | Telas públicas apenas respeitam o último tema lembrado no dispositivo. |

## Existing rules checked

| Existing rule | KB source | Effect |
|---|---|---|
| `/perfil` (`ProfileSettingsPage`) concentra perfil e configurações do usuário em tela única. | `knowledge/architecture/exports.md § UI routes` | keeps (estende adicionando seção de Aparência) |
| Tabela `public.user_settings` (1:1 com `profiles`) já possui coluna `display_prefs: Json` e é limpa na exclusão de conta. | `knowledge/architecture/data.md § Models / Entities` | keeps (utilizada para armazenar a preferência de tema) |
| Paleta atual em `src/index.css` define tokens claros da marca (`butter-*`, `cream`, `sand-*`, `line`, `ink-*`). | `knowledge/architecture/config.md § Config files` | changes (ganha contraparte escura quente mantendo a identidade da marca) |
| Cursos e livros possuem cor de capa escolhida pelo usuário (`cover_color`). | `knowledge/architecture/data.md § Models / Entities` | keeps (cores personalizadas preservadas nos dois modos) |

## Critical points and resolutions

| Point | Resolution | Alternatives discarded |
|---|---|---|
| Opções de tema e padrão inicial | Apenas Claro e Escuro; Claro como padrão inicial. | Incluir opção "Sistema" (acompanhar SO); iniciar em Escuro por padrão. |
| Onde o controle aparece | Seção de Aparência em `/perfil` + atalho rápido na barra lateral. | Apenas em `/perfil`; incluir também botão nas telas públicas. |
| Persistência e sincronização | Salvar na conta (`user_settings.display_prefs`) e lembrar no dispositivo; conta prevalece no login; logout mantém último tema ativo. | Salvar apenas no dispositivo; resetar para Claro ao fazer logout. |
| Cobertura de telas | 100% das telas da Mira (públicas, onboarding, app principal, modo foco e gráficos). | Deixar telas públicas ou modo foco sempre no claro. |

## Unconfirmed assumptions

- Nenhuma.

## Parked technical items

- Nenhum.

## Not applicable

- **Restrições externas (política, regulação, outros times):** Não se aplica; trata-se de preferência visual local/de conta sem implicações regulatórias ou dependências de outros times.
