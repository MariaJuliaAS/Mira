# ADR 001: Motor Procedural Unificado via Web Audio API

Status: accepted

## Context

O PRD exige dois modos de áudio ambiente contínuos em loop (**Lo-fi** e **Ruído marrom**) disponíveis exclusivamente em `/sessoes/nova`, sem depender de serviços externos (YouTube, Spotify) e sem seleção de faixas. A verificação do repositório mostrou que `public/` não possui arquivos de áudio (`favicon.svg` e `icons.svg` apenas) e `package.json` não possui bibliotecas de áudio.

## Options considered

1. **Opção A — Síntese procedural unificada via Web Audio API nativa:**
   - Um único `AudioContext` e `GainNode` mestre com rampas suaves (`linearRampToValueAtTime`) para evitar cliques.
   - **Ruído marrom:** buffer gerado com integrador leaky (`lastOut = (lastOut + 0.02 * white) / 1.02`) + filtro `BiquadFilterNode` (`lowpass`) em loop contínuo.
   - **Lo-fi:** lookahead scheduler (~72 BPM) com progressão harmônica suave estilo Rhodes filtrado, bumbo/caixa/chimbal macios e textura sutil de vinil.
2. **Opção B — Arquivos estáticos MP3/OGG em `public/audio/` com `<audio loop>`:**
   - Exigiria criar/licenciar e versionar arquivos binários no repositório, lidar com buffering/404 e manter dois mecanismos distintos (ou arquivo grande para Lo-fi).
3. **Opção C — Híbrido (Web Audio para ruído marrom + MP3 estático para Lo-fi):**
   - Duplica lógica de controle de volume, mute, pausa e tratamento de erro entre `<audio>` e `AudioContext`.

## Decision

Escolhida a **Opção A (síntese procedural unificada via Web Audio API)**, pelos princípios **P1** (menor mudança, zero dependências novas e zero assets binários), **P2** (contrato único `AmbientAudioEngine` para ambos os modos) e **P6** (isolamento completo em `src/features/sessions/audio/`).

## Consequences

- **Positivas:** funciona 100% offline, zero risco de 404 ou direitos autorais, troca instantânea entre Lo-fi e Ruído marrom sem sobreposição, e bundle mínimo.
- **Trade-offs:** o timbre do Lo-fi é procedural minimalista; caso no futuro a Mira queira substituir por um stream/arquivo próprio, a interface `AmbientAudioEngine` permite trocar apenas a implementação interna sem alterar o hook nem a UI.
