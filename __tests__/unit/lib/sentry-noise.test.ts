import type { ErrorEvent } from "@sentry/nextjs"
import { isInjectedScriptEvent } from "@/lib/sentry-noise"

function eventWith(filenames: string[]): ErrorEvent {
  return {
    type: undefined,
    exception: {
      values: [{
        type: "TypeError",
        value: "Cannot read properties of undefined (reading 'toLowerCase')",
        stacktrace: { frames: filenames.map((filename) => ({ filename, function: "sN" })) },
      }],
    },
  } as ErrorEvent
}

describe("isInjectedScriptEvent", () => {
  it("descarta evento com todos os frames em <script> (SHAREO-WEB-W)", () => {
    expect(isInjectedScriptEvent(eventWith(["<script>", "<script>", "<script>"]))).toBe(true)
  })

  it("mantém evento com algum frame do bundle do app", () => {
    expect(isInjectedScriptEvent(eventWith([
      "<script>",
      "https://www.shareo.com.br/_next/static/chunks/app/page-abc.js",
    ]))).toBe(false)
  })

  it("mantém evento de script de terceiro com URL (GTM)", () => {
    expect(isInjectedScriptEvent(eventWith(["https://www.googletagmanager.com/gtm.js"]))).toBe(false)
  })

  it("mantém evento sem stack trace", () => {
    expect(isInjectedScriptEvent({ type: undefined, message: "x" } as ErrorEvent)).toBe(false)
    expect(isInjectedScriptEvent(eventWith([]))).toBe(false)
  })
})
