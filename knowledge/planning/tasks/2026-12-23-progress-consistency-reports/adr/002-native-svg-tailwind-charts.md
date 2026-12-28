# ADR 002: Biblioteca dedicada para gráficos (Chart.js)

Status: accepted

## Context

O módulo **Progresso** precisa renderizar duas visualizações gráficas do Paper:
1. `Evolução das horas`: gráfico de barras verticais (12 semanas ou 6 meses) com valor acima de cada barra, rótulo abaixo e destaque de cor na barra do período atual.
2. `Evolução dos acertos`: gráfico de linha minimalista com pontos circulares, linhas horizontais sutis de referência e tooltips interativos.

Inicialmente propôs-se gráficos nativos em HTML/SVG, mas na aprovação do plano o usuário solicitou o uso de uma biblioteca dedicada (`chart.js`) com implementação enxuta e menor número de linhas.

## Options considered

1. **Chart.js (`chart.js` + `react-chartjs-2`):** biblioteca dedicada com `<Bar />` e `<Line />`, tooltips nativos, responsividade via `maintainAspectRatio: false` e plugin inline `afterDatasetsDraw` para valores sobre as barras.
2. **Componentes nativos em HTML/Tailwind + SVG:** sem dependências extras, porém exige cálculo manual de coordenadas e posicionamento de tooltip.

## Decision

Adotar a **opção 1 (`chart.js` + `react-chartjs-2`)**, conforme solicitação explícita do usuário na aprovação do plano, mantendo o mínimo de código (sem plugins extras como `chartjs-plugin-datalabels`) e utilizando os tokens da Mira (`#F5E1A0`, `#EBCB5F`, `#F0EBDD`, `#24211A`).

## Consequences

- **Positivas:** implementação mais curta, tooltips e responsividade nativos da biblioteca, fácil manutenção.
- **Trade-offs:** adiciona `chart.js` e `react-chartjs-2` ao `package.json` e ao bundle do cliente.
