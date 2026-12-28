# PRD: Áudio Ambiente na Sessão de Estudo

> Written by `prj-spec-refine` after the user confirms the final summary. Business only: what and why, never how.
> Status: `confirmed` · Date: 2026-12-24 · Task: `knowledge/planning/tasks/2026-12-24-session-ambient-audio/`

## Summary

Adicionar um controle de áudio ambiente na tela de sessão de estudo (`/sessoes/nova`) para que o estudante possa ouvir **Lo-fi**, **Ruído marrom** ou permanecer **Sem som** durante o foco, sem interromper o cronômetro.

**Success measure:** O estudante consegue selecionar, alternar, ajustar o volume ou silenciar o áudio ambiente durante uma sessão em `/sessoes/nova` sem sair do modo foco, sem interferir na contagem do cronômetro e sem depender de serviços externos.

## Main flow

1. O usuário acessa `/sessoes/nova` para iniciar ou retomar uma sessão de estudo; a opção de áudio inicia selecionada em **Sem som** e o volume padrão em **50%**.
2. Ainda na tela `/sessoes/nova` (antes de clicar em "Iniciar sessão" ou já com a sessão em andamento), o usuário escolhe entre **Lo-fi**, **Ruído marrom** ou **Sem som**.
3. Se escolheu **Lo-fi** ou **Ruído marrom** antes de iniciar, o som começa a tocar automaticamente quando a sessão entra em andamento (`in_progress`). Se trocou durante a sessão ativa, o novo som começa a tocar imediatamente (ou silencia ao escolher **Sem som**).
4. Durante a sessão ativa, o usuário pode alternar entre as três opções, ajustar o volume (0% a 100%) ou mutar/desmutar livremente, sem pausar ou alterar o cronômetro.
5. Ao pausar a sessão (`paused`), o áudio pausa automaticamente; ao retomar (`in_progress`), o áudio volta a tocar automaticamente se havia um som selecionado.
6. Ao finalizar (`completed`) ou descartar a sessão — ou ao sair de `/sessoes/nova` / recarregar a página — o áudio é encerrado.

## Actors and permissions

| Actor | Can | Cannot |
|---|---|---|
| Estudante autenticado (dono da sessão) | Escolher entre Lo-fi, Ruído marrom e Sem som; ajustar volume e mutar/desmutar em `/sessoes/nova` | Mixar mais de um som ao mesmo tempo; subir áudios próprios; vincular contas/links externos; editar ou consultar áudio no histórico de sessões |
| Visitante não autenticado | — | Acessar `/sessoes/nova` (bloqueado pela regra existente de `PrivateRoute`) |

## Business rules

| ID | Rule | When violated |
|---|---|---|
| R1 | Existem exatamente três modos de áudio mutuamente exclusivos: **Sem som**, **Lo-fi** e **Ruído marrom**. Apenas um pode estar ativo por vez. | Ao selecionar uma nova opção, a anterior é desativada automaticamente (não há sobreposição de sons). |
| R2 | A seleção inicial do áudio acontece exclusivamente na página `/sessoes/nova`. Após iniciada, se o usuário sair do modo foco para outras telas da Mira, uma caixinha flutuante discreta no canto inferior direito permite alternar entre **Lo-fi**, **Ruído marrom** e **Sem som**, pausar/retomar e ajustar o volume. | Não há controles de áudio fora de `/sessoes/nova` quando nenhuma música foi iniciada. |
| R3 | Toda sessão aberta em `/sessoes/nova` começa sempre em **Sem som** com volume inicial de **50%**, sem carregar preferências de sessões anteriores. | Ao iniciar uma nova sessão ou retornar a `/sessoes/nova` após sair/recarregar, o áudio inicia desligado (**Sem som**) e o volume em 50%. |
| R4 | Se um som for selecionado no estado de preparação em `/sessoes/nova`, a reprodução só inicia quando o usuário inicia a sessão (`in_progress`). | Não há reprodução prévia de som antes de a sessão começar. |
| R5 | Durante a sessão ativa, o usuário pode trocar o modo de áudio, ajustar o volume (0% a 100%) e mutar/desmutar a qualquer momento sem impactar o cronômetro. | Mudanças de áudio nunca pausam, reiniciam ou alteram o tempo rastreado da sessão. |
| R6 | Ao pausar a sessão (`paused`), o áudio **não** pausa automaticamente — o usuário decide se quer pausar ou continuar ouvindo. O áudio encerra ao concluir (`completed`) ou descartar a sessão. | Pausar o cronômetro mantém o áudio no estado escolhido pelo usuário. |
| R7 | O modo **Lo-fi** reproduz em loop contínuo faixas Lo-fi CC0 1.0 Universal (`btahir/open-lofi`) hospedadas localmente pela própria Mira em `public/audio/lofi/` (100% seguras para uso comercial em SaaS), e o modo **Ruído marrom** reproduz ruído marrom contínuo em loop, sem seleção manual de faixas ou login em terceiros. | Não há troca manual de faixas, playlists externas, player externo visível ou login em terceiros. |
| R8 | Se o usuário sair do modo foco (`/sessoes/nova`) enquanto o áudio estiver ativo/pausado, a música continua tocando (ou pausada conforme escolha do usuário) com a caixinha flutuante no canto inferior direito. Recarregar a página ou fazer logout reseta o áudio para **Sem som**. | Ao sair de `/sessoes/nova`, o áudio não é interrompido e pode ser controlado pelo mini-player no canto inferior direito. |
| R9 | O áudio ambiente é estritamente uma ferramenta de apoio durante o foco e não é salvo em `study_sessions`, não aparece no histórico (`/sessoes`) nem afeta relatórios (`/progresso`). | Histórico e indicadores permanecem inalterados independentemente do áudio utilizado. |

## States and transitions

- **Inativo (Sem som)**: estado inicial em `/sessoes/nova` (e após sair da rota, recarregar, finalizar ou descartar). Selecionar Lo-fi ou Ruído marrom antes de iniciar deixa o modo **armado** para tocar ao iniciar a sessão; selecionar durante `in_progress` move imediatamente para **Reproduzindo**.
- **Armado (sessão pronta, antes de iniciar)**: modo Lo-fi ou Ruído marrom escolhido em `/sessoes/nova`, ainda em silêncio. Ao iniciar a sessão → **Reproduzindo**; ao escolher **Sem som** → **Inativo**.
- **Reproduzindo**: áudio selecionado tocando em loop durante sessão `in_progress`.
  - Pausar sessão → **Pausado pela sessão**
  - Mutar (ou volume 0%) → **Mutado** (sessão continua `in_progress`)
  - Trocar entre Lo-fi e Ruído marrom → continua **Reproduzindo** o novo som
  - Selecionar **Sem som** → **Inativo**
  - Concluir/descartar sessão ou sair de `/sessoes/nova` → **Inativo**
  - Erro de reprodução / bloqueio do navegador → **Indisponível (erro)**
- **Pausado pela sessão**: sessão está `paused`, seleção de áudio é preservada em silêncio. Ao retomar sessão → **Reproduzindo** (ou **Mutado**, se estava mutado); ao trocar para **Sem som**, concluir/descartar ou sair da rota → **Inativo**.
- **Mutado**: áudio selecionado silenciado pelo usuário durante sessão ativa; ao desmutar → **Reproduzindo**.
- **Indisponível (erro)**: falha ao reproduzir ou bloqueio de áudio do navegador; cronômetro segue intacto; usuário pode tentar novamente (→ **Reproduzindo**) ou selecionar **Sem som** (→ **Inativo**).

## Exceptions and edge cases

- **Falha ao carregar áudio ou bloqueio de reprodução do navegador**: o cronômetro e o fluxo da sessão continuam normalmente; exibe uma mensagem discreta na área de áudio avisando que não foi possível reproduzir o som, com opção de tentar novamente ou seguir em **Sem som**.
- **Troca rápida entre Lo-fi e Ruído marrom**: apenas o último modo selecionado permanece ativo, sem sobreposição de faixas.
- **Saída da aba/rota `/sessoes/nova` ou reload durante sessão ativa**: o áudio para imediatamente; a sessão continua ativa conforme regra existente e, se o usuário voltar para `/sessoes/nova`, o áudio volta em **Sem som**.
- **Mutar e pausar/retomar a sessão**: se o usuário mutou manualmente o som antes de pausar, ao retomar a sessão o som permanece mutado até o usuário desmutar.

## Notifications

Não há notificações externas ou push. Apenas feedback visual discreto na própria área de áudio de `/sessoes/nova` em caso de erro/bloqueio de reprodução.

## Scope

**In**

- Seletor de áudio (**Sem som**, **Lo-fi**, **Ruído marrom**) exclusivo na página `/sessoes/nova`.
- Controle de volume (0% a 100%, padrão 50%) e botão de mutar/desmutar.
- Sincronização automática do áudio com os estados da sessão (`in_progress`, `paused`, `completed`, descarte).
- Fluxo contínuo em loop para Lo-fi e Ruído marrom próprios da Mira.
- Tratamento discreto de erro/bloqueio de reprodução sem interromper o cronômetro.

**Out (explicitly)**

| Item | Note |
|---|---|
| Seleção de múltiplas faixas ou playlists de Lo-fi | Mantém o modo foco simples e sem distrações na v1 |
| Integração com YouTube, Spotify ou links externos | Evita dependência de contas externas e complexidade fora do escopo |
| Upload de áudios personalizados pelo usuário | Fora do escopo inicial |
| Mixagem simultânea (Lo-fi + Ruído marrom juntos) | Opções mutuamente exclusivas por simplicidade |
| Persistência da preferência de áudio/volume entre sessões | Decisão explícita de começar sempre em Sem som e volume 50% |
| Player global tocando fora de `/sessoes/nova` | Escopo restrito à tela de sessão na v1 |
| Registro do áudio usado no histórico ou relatórios | Áudio é apenas ferramenta de apoio durante o foco |

## Existing rules checked

| Existing rule | KB source | Effect |
|---|---|---|
| `/sessoes/nova` (`StudySessionTimerPage`) exibe o cronômetro em modo foco nos estados pronta, em andamento, pausada e finalização, protegido por `PrivateRoute` | `knowledge/architecture/exports.md § UI routes` | keeps |
| Sessões de estudo (`study_sessions`) têm estados `in_progress`, `paused` e `completed`, com no máximo 1 sessão ativa por usuário | `knowledge/architecture/data.md § StudySession` | keeps |
| Histórico de sessões (`/sessoes`) e relatórios (`/progresso`) consolidam sessões concluídas | `knowledge/architecture/exports.md § UI routes`, `knowledge/glossary/terms.md` | keeps |

## Critical points and resolutions

| Point | Resolution | Alternatives discarded |
|---|---|---|
| Controle durante a sessão | Escolher e trocar livremente entre as 3 opções, ajustar volume e mutar em `/sessoes/nova` sem interromper o cronômetro | Escolha fixa apenas antes de iniciar |
| Transições de estado da sessão | Pausar áudio ao pausar sessão, retomar ao retomar e encerrar ao concluir/descartar | Áudio totalmente independente do cronômetro |
| Experiência do Lo-fi | Fluxo Lo-fi contínuo pronto da própria Mira em loop | Lista de várias faixas/estações; integração com YouTube/Spotify |
| Padrão inicial e memória | Começar sempre em Sem som e volume 50% a cada sessão | Lembrar última escolha de áudio/volume |
| Navegação fora de `/sessoes/nova` | Áudio restrito à rota `/sessoes/nova`; para ao sair ou recarregar | Player global persistente entre todas as rotas da Mira |
| Onde selecionar o som | Exclusivamente na página `/sessoes/nova` (não em telas anteriores); se escolhido no estado pronta, só toca ao iniciar a sessão | Seleção em modais/telas anteriores ou prévia tocando antes de iniciar |

## Unconfirmed assumptions

Nenhuma.

## Parked technical items

Nenhum.

## Not applicable

- **Restrições externas (política, regulação, outros times)**: não aplicável no nível de negócio (questões de origem/licenciamento dos arquivos de áudio ficam a cargo da fase de design/implementação).
