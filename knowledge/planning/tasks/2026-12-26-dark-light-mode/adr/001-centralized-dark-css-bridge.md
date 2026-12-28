# ADR 001: Ponte semântica centralizada em CSS para modo escuro

Status: accepted

## Context

Uma busca no código (`git grep -c --untracked "bg-white" -- src/`) mostrou que **60 arquivos** usam `bg-white` diretamente para superfícies de páginas, cards e modais, e mais de 40 ocorrências usam `bg-primary ... text-foreground` em botões primários. No modo escuro, manter `bg-white` como branco puro quebraria a regra `R3` (100% das telas no tema ativo), enquanto usar `text-foreground` claro sobre `bg-primary` amarelo-manteiga quebraria o contraste.

## Options considered

1. **Refatorar todos os ~60 arquivos** trocando `bg-white` por `bg-card` e `text-foreground` em botões `bg-primary` por `text-primary-foreground`.
   - Prós: código mais semântico em cada componente.
   - Contras: diff extenso tocando quase todas as features em paralelo, alto risco de conflito e regressão visual.
2. **Ponte semântica centralizada em `src/index.css`** mantendo os tokens escuros quentes da Mira no bloco `.dark` e definindo regras específicas em `.dark` para `.bg-white` (mapeando para `var(--card)`) e `.bg-primary.text-foreground` (mapeando para `var(--primary-foreground)`), sem alterar `--color-white`.
   - Prós: mudança mínima e reversível (P1), cobre imediatamente 100% das telas e modais sem tocar 60 arquivos, e preserva `text-white` / `bg-white` quando necessário fora desse escopo.
   - Contras: exige atenção pontual em casos especiais (como gráficos `<canvas>` e SVGs), tratados na slice `S2`.

## Decision

Adotar a **Opção 2 (ponte semântica centralizada em `src/index.css`)**, guiada pelo princípio **P1** (menor mudança que atinge o objetivo) e **P6** (evitar tocar arquivos de todas as features).

## Consequences

- `S0` concentra a definição da paleta escura quente (`#171512` base, `#201D18` card, `#1C1915` sidebar, `#F4EFE4` texto, `#E9CE7C` butter primário) e a ponte `.dark` em `src/index.css`.
- `S1` e `S2` podem rodar em paralelo sem conflitar com telas não relacionadas.
- Elementos que desenham cores fora do CSS (Chart.js `<canvas>`) ou usam hex fixo são tratados explicitamente em `S2`.
