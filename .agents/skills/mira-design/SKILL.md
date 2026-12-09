---
name: mira-design
description: Design system e guia de criação de telas da Mira, plataforma web de organização, planejamento e acompanhamento de estudos (concursos, residências, certificações, vagas, cursos). Use SEMPRE que for criar, editar ou revisar qualquer tela, componente, layout ou estilo da Mira (dashboard, objetivos, cursos, planejamento, sessões, progresso, biblioteca, login), ou quando precisar de cores, tipografia, espaçamento, ícones e padrões visuais do projeto.
---

# Mira — Design System e Guia de Telas

A Mira é um **assistente pessoal de estudos**, não um gerenciador de tarefas. Deve transmitir organização, produtividade, motivação e evolução, com sensação de acolhimento, leveza e tranquilidade. Os tokens abaixo foram extraídos do arquivo de design (Paper, arquivo "Mira", telas v2/v3). **Use os valores exatos; não invente novas cores nem fontes.** Os tokens prontos para código estão em [references/tokens.css](references/tokens.css).

## 1. Princípios

- Moderno, levemente minimalista, elegante e acolhedor. Limpo, mas **não vazio**; minimalista, mas **não simplório**.
- **Branco** é a base (fundos e áreas de conteúdo). **Amarelo-manteiga** (suave, levemente quente, nunca vibrante) é destaque estratégico: botão principal, progresso, seleção, ícones, detalhes. Nunca em grandes áreas que cansem a vista.
- Neutros quentes (off-white, bege, cinza-claro) separam seções e criam profundidade. Texto em marrom-escuro quente, nunca preto puro.
- Evitar: excesso de decoração, cores fortes, sombras pesadas, cards desnecessários, aparência de template genérico de dashboard.
- **Cada tela se adapta ao conteúdo**: umas mais visuais (objetivos, biblioteca), outras funcionais (planejamento, sessão), outras de dados (histórico, progresso). Não repetir a mesma estrutura de cards em todas.
- **Não inventar funcionalidades** que não foram descritas. Textos em pt-BR, tom gentil e motivador, sem julgamento (ex.: "Cantinho da Vergonha": "Sem julgamento, só um empurrãozinho.").
- Foco em desktop (1440px de largura nas artboards), com adaptação responsiva para tablet e celular. Confortável para longas sessões de estudo.

## 2. Cores

### 2.1 Amarelo-manteiga (destaque)
| Token | Hex | Onde usar |
|---|---|---|
| `--butter-500` | `#F5E1A0` | **Cor de marca principal.** Botão primário, item ativo da sidebar, logo, avatar, barras de progresso, ícones em círculo. |
| `--butter-600` | `#EBCB5F` | Preenchimento forte de progresso/gráficos, ponto de notificação (borda branca 2px), arcos de anel de progresso. |
| `--butter-700` | `#E3B93F` | Estado "Em andamento" (ponto do chip), borda esquerda de destaque. |
| `--butter-800` | `#B8901F` | Traços de ícones/gráficos sobre fundo amarelo claro (uso raro). |
| `--butter-text` | `#8A6A12` | Texto/ponto de estado "Pendente"; metas ("meta 12h"). |
| `--butter-100` | `#FBF3D6` | Fundo de cards de destaque/indicadores (consistência, percentuais). |
| `--butter-150` | `#FAF0CB` | Blocos de evento no calendário semanal (fundo). |
| `--butter-200` | `#F6EFD3` | Chip de estado "Planejada", ícones em quadrado 40px de atividades. |
| `--butter-50` | `#FFFDF6` | Fundo de cards "Adicionar…" (borda tracejada `#E3CF85`, 1.5px). |

### 2.2 Neutros quentes
| Token | Hex | Onde usar |
|---|---|---|
| `--white` | `#FFFFFF` | Fundo da página/áreas de conteúdo, cards, inputs, botões secundários. |
| `--cream` | `#FBF9F3` | Fundo da sidebar. |
| `--sand-100` | `#F6F2E8` | Chips neutros (ex.: "Reagendada"), caixa de data (SÁB 28), áreas de apoio. |
| `--sand-200` | `#EFE6D2` | Capas padrão de livros/cursos (placeholder). |
| `--sand-300` | `#E9E3D2` | Fundo de overlay/telas de modal e login (fundo atrás do cartão). |
| `--line` | `#ECE6D6` | Divisores, bordas da sidebar, linhas de tabela/lista (1px). |
| `--line-soft` | `#F0EBDD` | Divisores mais sutis dentro de cards. |
| `--border` | `#E3DCC8` | **Borda padrão de cards, inputs e botões secundários** (1px; 1.5px em botões secundários grandes). |
| `--border-strong` | `#CFC6AA` | Borda de hover/foco leve. |

### 2.3 Texto
| Token | Hex | Onde usar |
|---|---|---|
| `--ink` | `#24211A` | Texto principal, títulos, ícones ativos (traço), texto sobre botões amarelos. Também fundo de botões/elementos escuros. |
| `--ink-muted` | `#7B7667` | Texto secundário, subtítulos, ícones e itens inativos da sidebar, metadados. |
| `--ink-subtle` | `#9A9584` | Terciário: legendas, placeholders, horários do calendário. |
| `--ink-disabled` | `#B9B2A0` | Estado "Não iniciado"/"Pausado", elementos desabilitados. |

### 2.4 Cores semânticas (estados e categorias) — discretas, dessaturadas
| Significado | Fundo | Ponto/Acento | Texto |
|---|---|---|---|
| **Ativo / Em andamento (curso, objetivo) / Concluído** (sucesso) | `#E6EFE0` | `#5E8C61` | `#3F6B43` |
| **Atrasada / Descartar / Excluir** (perigo) | `#F9E8E1` | `#8A3F2A` | `#8A3F2A` |
| **Pendente** (atenção) | `#FBF3D6` | `#E3B93F` | `#8A6A12` |
| **Planejada** | `#F6EFD3` | `#EBCB5F` | `#24211A` |
| **Reagendada / Não iniciado / Pausado** (neutro) | `#F6F2E8` | `#B9B2A0` | `#7B7667` |

Categorias de atividade (calendário/planejamento): **Aula** = amarelo `#E3B93F` (fundo `#FAF0CB`), **Revisão** = verde `#5E8C61` (fundo `#E6EFE0`), **Prática** = azul-acinzentado `#6C8199` (fundo `#E6ECF2`), **Simulado** = lilás `#7B6FA3` (fundo claro lilás). Cada evento do calendário usa **borda esquerda 4px** na cor da categoria + ponto de 10px na legenda.

Transparências: vidro/overlays `#FFFFFFD9` (85%), `#FFFFFF80`; trilho de barras `#24211A1A`.

### 2.5 Regras de uso
1. Proporção alvo: ~80% branco/neutros, ~15% amarelo suave, ~5% semânticas.
2. Amarelo forte (`#EBCB5F`) só em dados/progresso e pequenos acentos; botões e seleções usam `#F5E1A0`.
3. Estado nunca só por cor: sempre ponto/ícone + rótulo.
4. Texto sempre `--ink` ou `--ink-muted` sobre branco/creme (contraste AA). Nunca texto amarelo sobre branco, exceto `#8A6A12`.

## 3. Tipografia

Duas famílias (Google Fonts): **Bricolage Grotesque** (títulos/números de destaque) e **Inter** (todo o resto). Fallback: `system-ui, sans-serif`.

| Papel | Fonte | Tam./Linha | Peso | Letter-spacing |
|---|---|---|---|---|
| Display (saudação do dashboard) | Bricolage | 52/54 | 800 | -0.04em |
| H1 de página | Bricolage | 40/44 | 800 | -0.03em |
| H2 grande / números de destaque | Bricolage | 30/36, 36/40 | 800 | -0.03em |
| H2 seção | Bricolage | 24/30, 26/32 | 800 | -0.03em |
| H3 card | Bricolage | 20/24, 22/26 | 800 | -0.03em |
| Logo "mira" (minúsculo) | Bricolage | 26/32 | 800 | -0.03em |
| Eyebrow (data/rótulo de seção) | Inter | 13/16, uppercase | 500 | 0.08em |
| Subtítulo de página | Inter | 17/22 | 400 | — |
| Corpo grande | Inter | 15/22 | 400 | — |
| Corpo / itens de nav | Inter | 14/18 (nav 500; ativo 600) | 400–600 | — |
| Título de item (lista/card) | Inter | 14–15/18 | 600–700 | — |
| Botão | Inter | 14–16/20 | 700 | — |
| Meta/legenda | Inter | 12–13/16 | 400–600 | — |
| Chip/etiqueta | Inter | 12/16 | 600 | — |
| Micro (badges, eixos) | Inter | 10–11/12–14 | 600–700 | 0.06em (uppercase) |

Regras: títulos sempre peso 800 com tracking negativo; Inter usa pesos 500/600/700 (não 300). Uppercase apenas em eyebrows e micro-rótulos. Números de tempo no formato `1h 30`, `45 min`, `14:00 · 1h 00`.

## 4. Forma, espaço e elevação

- **Raios**: cards grandes 20–24px; cards médios/itens 14–18px; inputs e itens de nav 10–14px; chips 13px (altura 26px, pílula); botões grandes 26px (altura 52px, pílula); avatares/ícones circulares 50%. Raios pequenos (2–3px) só em barras e pontos.
- **Espaçamento** (base 4/2): gaps 4, 6, 8, 10, 12, 16, 20, 24, 36. Padding de card 24–28px. Gap entre seções 36px.
- **Layout de página (desktop 1440)**: sidebar fixa 248px + conteúdo com padding `40px 56px 56px` e gap vertical 36px.
- **Sombras** discretas e quentes (usar a cor do texto com alfa baixo, nunca preto): padrão `0 8px 16px #24211A24`; flutuante `0 10px 30px #24211A1F`; modal `0 24px 60px #24211A38`; foco `0 0 0 3px #24211A2E` (ou anel verde `0 0 0 4px #5E8C6138`). Preferir **bordas** (`--border`) a sombras para separar cards.
- **Bordas**: 1px `--border`/`--line`. Cards de ação vazia ("Adicionar…"): fundo `--butter-50`, borda **tracejada** 1.5px `#E3CF85`, raio 24px.

## 5. Componentes

**Sidebar** (248px, fundo `--cream`, borda direita 1px `--line`, padding `32px 20px 24px`): topo com logo (círculo 30px `#F5E1A0` com ponto 12px `--ink` + "mira"); itens de 42px de altura, raio 10px, ícone 18px + rótulo 14px, gap 12px. **Ativo**: fundo `#F5E1A0`, texto/ícone `--ink` 600. **Inativo**: sem fundo, `--ink-muted` 500. Itens: Dashboard, Objetivos, Cursos, (Biblioteca), Planejamento, Sessões, Progresso. Rodapé: avatar 36px `#F5E1A0` com iniciais (700) + nome + "Ver perfil", separado por borda superior `--line`.

**Cabeçalho de página**: eyebrow uppercase + título Bricolage + subtítulo `--ink-muted`; à direita ações (botão primário, sino em círculo 44px branco com borda `--line` e ponto amarelo `#EBCB5F`, pílula de perfil).

**Botão primário**: fundo `#F5E1A0`, texto `--ink` 700, raio pílula, ícone 16–18px à esquerda. **Secundário**: fundo branco, borda 1–1.5px `--border`, texto `--ink`. **Destrutivo**: secundário com texto/ícone `#8A3F2A` (confirmação em modal: ícone em círculo 60px `#F9E8E1`). Sempre definir hover, foco, desabilitado.

**Chip de estado**: altura 26px, raio 13px, padding-x 12px, fundo semântico, ponto 6px + texto 12px/600. **Tabs/filtros** com contagem ("Todos 7", "Em andamento 4"). Campo de busca: branco, borda `--border`, ícone de lupa `--ink-muted`.

**Cards**: branco com borda `--border` e raio 20–24px, **ou** fundo suave (`--butter-100`/`--sand-100`) sem borda para destaque. Alternar tipos para não ficar monótono. Indicadores com número Bricolage grande + rótulo Inter 12px `--ink-muted`.

**Progresso**: barras com trilho `#24211A1A` ou `--sand-100`, altura 6–8px, raio total, preenchimento `#F5E1A0`/`#EBCB5F` (verde `#5E8C61` para concluído); anel/gráficos nos mesmos tons; percentual em Bricolage ou Inter 700.

**Ícones**: estilo **Lucide/outline**, viewBox 24, traço 2px, `round` caps/joins, sem preenchimento. Tamanho 18px (nav), 16–20px (botões/ações), 26px+ em círculos de destaque. Cor `--ink` (ativo) ou `--ink-muted` (inativo); círculo de fundo `#F5E1A0`.

**Calendário semanal**: colunas SEG–DOM com cabeçalho "SEG 23" (dia de hoje destacado "SEX · HOJE"), eixo de horas 08:00–19:00 em `--ink-subtle`, eventos como blocos com borda esquerda 4px da categoria, título 13–14/600 e "08:00 · 1h 30" abaixo. Alternância Calendário/Lista (segmented control) e legenda das categorias. **Lista**: linhas separadas por `--line`, caixa de data 60×64 raio 14 `--sand-100` ("SÁB 28"), título, curso, chip de estado.

**Modal de confirmação**: fundo da tela `#E9E3D2`, cartão branco 480px, raio 28px, sombra de modal, ícone em círculo 60px, título Bricolage 28/32 centralizado, texto 15/22 `--ink-muted`, botão primário "continuar" no topo e destrutivo secundário abaixo (altura 52px).

**Capas** (cursos/livros): imagem ou capa padrão em `--sand-200` gerada pela Mira. **Login**: cartão central minimalista, mensagem "Que bom te ver de novo.", campos E-mail/Senha, "Lembrar de mim", botão "Entrar" primário.

## 6. Telas existentes (padrão de cada uma)

| Tela | Natureza | Pontos-chave |
|---|---|---|
| **Dashboard** (prioridade máxima) | Centro da experiência, visual + dados | Saudação display ("Bom dia, {nome}."), ações rápidas (Iniciar sessão de estudo [primário], Adicionar atividade, Cadastrar curso, Cadastrar objetivo), Planejamento da semana (lista com caixa de data + chip), "Cantinho da Vergonha" (pendências atrasadas com chip vermelho), Meus cursos com progresso, indicadores (consistência, horas) em cards `--butter-100`, card tracejado de ação |
| **Meus objetivos** | Visual | Cards ricos por objetivo: categoria (Processo seletivo, Vaga de emprego, Residência, Certificação, Concurso público), chip Ativo/Pausado, título, descrição, data-alvo + "faltam N meses", nº de cursos/atividades; filtros Ativos/Concluídos/Arquivados; card "Adicionar objetivo" tracejado |
| **Meus cursos** | Visual + funcional | Grade de cards com capa, plataforma, carga horária, objetivo vinculado, chip de estado e ação ("Finalizar curso", "Iniciar curso", "Curso finalizado"); filtros por estado/objetivo e busca |
| **Planejamento semanal / em lista** | Funcional | Calendário por semana (23 – 29 nov), navegação de semana, legenda de categorias, estados Atrasada/Pendente/Planejada/Reagendada, alternância Calendário/Lista |
| **Sessão de estudo** (pronta, em andamento, pausada) | Foco, mínima distração | Cronômetro grande em Bricolage, controles claros, poucos elementos |
| **Finalização da sessão** (+ confirmar descarte) | Formulário | Resumo de tempo, campos de registro (questões, anotações), salvar/descartar com modal destrutivo |
| **Histórico de estudos** | Dados | Lista/tabela de sessões com filtros e totais |
| **Detalhes da sessão** (+ confirmar exclusão) | Detalhe | Dados da sessão e bloco "Esta sessão nos indicadores" (horas da semana, meta de dias, questões e % de acertos); editar/excluir recalcula indicadores |
| **Minha biblioteca** | Visual | Seções "Lendo / Quero ler / Já li" com capas de livros, filtros e busca, botão "Adicionar livro" |
| **Login** | Minimal | Ver componente de login |

Navegação principal: Dashboard, Objetivos, Cursos, Biblioteca, Planejamento, Sessões, Progresso.

## 7. Checklist ao criar uma tela

1. Reutilize sidebar 248px e cabeçalho padrão; marque a página atual com `#F5E1A0`.
2. Fundo branco; use tokens de `references/tokens.css` (nada de hex avulso).
3. Hierarquia: eyebrow → título Bricolage 800 → subtítulo muted → conteúdo; 1 ação primária amarela por tela/região.
4. Varie a estrutura conforme a finalidade da tela (não só grade de cards iguais).
5. Estados vazios, carregando, hover/foco/desabilitado e destrutivo com confirmação.
6. Responsivo: a sidebar vira barra/menu em tablet e celular; grades colapsam para 1–2 colunas; mantenha alvos de toque ≥ 44px.
7. Acessibilidade: contraste AA, foco visível, rótulos textuais junto de cores e ícones.
8. Textos em pt-BR, acolhedores; não adicione funcionalidades, métricas ou decorações não pedidas.
