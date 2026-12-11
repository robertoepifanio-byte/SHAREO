/**
 * lib/sentry-noise.ts — Descarta eventos do Sentry que não vêm do código do ShareO.
 *
 * Caso que motivou (SHAREO-WEB-W, 11/12/2026): `TypeError ... reading 'toLowerCase'`
 * com TODOS os frames em `<script>`, coluna ~152 650 da linha 1. É script de
 * extensão do navegador injetado como texto na página: o `denyUrls` não pega,
 * porque o frame não tem URL `chrome-extension://`.
 *
 * O código do app sempre tem URL (`/_next/static/chunks/...`); GTM, GA4 e Pixel
 * também (domínios próprios). Os únicos scripts inline do ShareO são JSON-LD e
 * os snippets curtos de analytics, então um evento em que nenhum frame tem URL
 * real não aponta para código nosso.
 */

import type { ErrorEvent } from "@sentry/nextjs"

// Nomes que o navegador/Sentry dá a código sem arquivo de origem.
const SEM_ARQUIVO = new Set(["<script>", "<anonymous>", "[native code]"])

export function isInjectedScriptEvent(event: ErrorEvent): boolean {
  const frames = event.exception?.values?.flatMap((e) => e.stacktrace?.frames ?? []) ?? []
  // Sem stack trace não há como saber a origem: manter o evento.
  if (frames.length === 0) return false
  return frames.every((f) => !f.filename || SEM_ARQUIVO.has(f.filename))
}
