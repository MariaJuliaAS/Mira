# ADR 002: Motor Híbrido (YouTube IFrame API para Lo-fi + Web Audio API para Ruído Marrom)

Status: accepted

## Context

Após testar o motor procedural de Lo-fi (ADR-001), o usuário relatou que o som sintetizado era desconfortável e repetitivo, solicitando Lo-fi real via YouTube sem alterar o visual minimalista da tela `/sessoes/nova`.

## Options considered

1. **Opção A — Motor híbrido (YouTube IFrame API invisível para Lo-fi + Web Audio API para Ruído marrom):**
   - `youtubeLofiPlayer.ts` carrega `https://www.youtube.com/iframe_api` sob demanda, monta um `YT.Player` oculto fora da tela (`left: -9999px`, `1x1px`, `opacity: 0`) com lista curada de streams 24/7 (Lofi Girl + fallbacks) e expõe `start`, `stop`, `setVolume`, `dispose`.
   - `ambientAudioEngine.ts` continua responsável pela exclusividade mútua (`R1`), mantendo o Ruído marrom em Web Audio API.
2. **Opção B — Arquivos MP3 locais em `public/audio/`.**
   - Descartada pelo usuário, que optou pelo YouTube dado que a Mira já requer conexão com a internet.

## Decision

Adotada a **Opção A**, preservando integralmente o contrato `AmbientAudioEngine`, o hook `useSessionAmbientAudio` e o componente `SessionAudioControls` (**P1**, **P2**, **P9**). Substitui o ADR-001 apenas para o modo **Lo-fi**.

> **Atualização final para SaaS comercial (2026-12-25):** Para eliminar qualquer risco de direitos autorais em SaaS comercial, as rádios de terceiros foram substituídas por 4 faixas **CC0 1.0 Universal (Domínio Público)** do repositório `btahir/open-lofi`, hospedadas localmente em `public/audio/lofi/track-1.mp3`..`track-4.mp3` e reproduzidas em playlist contínua via HTML5 `<audio>`.

## Consequences

- **Positivas:** Lo-fi musical real 24/7 sem arquivos binários no repositório e sem UI externa visível.
- **Trade-offs:** o modo Lo-fi depende de acesso a `youtube.com`; em caso de bloqueio ou falha, o erro é exibido de forma discreta mantendo o cronômetro intacto e o **Ruído marrom** disponível localmente.
