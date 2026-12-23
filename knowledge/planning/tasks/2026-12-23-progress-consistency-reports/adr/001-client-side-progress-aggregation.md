# ADR 001: Agregação de progresso e relatórios no cliente (Shape A)

Status: accepted

## Context

O módulo **Progresso** (`/progresso`) combina indicadores históricos (sequência atual e maior sequência desde o início do histórico do usuário, calendário mensal navegável, evolução de 12 semanas / 6 meses) e relatórios filtráveis por período e objetivo (`Esta semana`, `Últimos 30 dias`, `Últimos 3 meses`, `Objetivo`).

Pelo levantamento da base de conhecimento e do código (`src/types/database.ts`), todas as colunas brutas necessárias já existem em `study_sessions`, `study_goal_history` e `goals`. O projeto não mantém pasta `supabase/migrations/` versionada: alterações de SQL/RPC exigem edição manual no dashboard da Supabase e regeneração de `src/types/database.ts`.

## Options considered

1. **Agregação pura no cliente sobre snapshot paginado (Shape A):** `src/features/progress/api.ts` busca sessões concluídas não excluídas (8 colunas enxutas, paginadas com `.range()` de 1.000 em 1.000), histórico de metas e objetivos não excluídos; funções puras em `src/features/progress/utils/` calculam todos os view models em memória (`useMemo`).
2. **Novas RPCs SQL no Supabase Postgres (Shape B):** criar `get_progress_consistency` e `get_progress_report` no Postgres e disparar nova chamada RPC a cada troca de mês, período ou objetivo.

## Decision

Adotar a **opção 1 (Shape A)**, guiada pelos princípios **P1** (menor mudança que atinge o objetivo, sem depender de migrations manuais ou regeneração de `src/types/database.ts`), **P2** (regras de negócio R1–R14 codificadas em funções puras tipadas) e **P13** (um único dono para os dados brutos e zero latência de rede ao navegar meses ou alternar filtros).

Evidência: cada linha de sessão seleciona apenas 8 colunas (`~100 bytes`), de modo que mesmo um histórico denso de 3.000 sessões equivale a ~300 KB carregados uma única vez ao abrir `/progresso`, com paginação `.range()` garantindo integridade além do limite padrão de 1.000 linhas do PostgREST.

## Consequences

- **Positivas:** entrega 100% autocontida no repositório, troca instantânea entre abas, meses e filtros, e lógica de domínio facilmente testável isoladamente.
- **Trade-offs / risco monitorado:** se no futuro um usuário acumular dezenas de milhares de sessões, a carga inicial de `study_sessions` crescerá linearmente. Como o cálculo está isolado em `api.ts` + `utils/`, migrar a agregação para RPC no futuro não exige reescrever os componentes de UI.
