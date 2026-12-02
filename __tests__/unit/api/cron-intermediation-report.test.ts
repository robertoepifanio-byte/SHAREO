/** @jest-environment node */
/**
 * O relatório de intermediações só pode sair de PRODUÇÃO.
 *
 * Em 01/12/2026 a staging mandou "Relatório de intermediações — novembro de
 * 2026" com assunto, remetente e nome de arquivo idênticos aos do relatório
 * fiscal real, só com reservas das fixtures E2E. A staging roda com
 * VERCEL_ENV=production, então a única diferença confiável é a URL pública.
 * O que se afirma aqui é a CONTAGEM DE ENVIOS, não o status da resposta.
 */

jest.mock("@/lib/auth/cron-guard", () => ({ assertCronAuth: () => null }))

const mockFetchRows = jest.fn()
const mockAdmins    = jest.fn()
jest.mock("@/lib/financial-export", () => ({
  fetchFinancialRows:     (...a: unknown[]) => mockFetchRows(...a),
  getFinanceAdmins:       (...a: unknown[]) => mockAdmins(...a),
  getPreviousMonthWindow: () => ({
    firstDay:   new Date("2026-11-01T03:00:00Z"),
    lastDay:    new Date("2026-12-01T02:59:59Z"),
    monthLabel: "novembro de 2026",
  }),
}))

const mockSend = jest.fn()
jest.mock("@/lib/email", () => ({
  sendIntermediationReportEmail: (...a: unknown[]) => mockSend(...a),
}))

const URL_VARS = ["AUTH_URL", "NEXTAUTH_URL", "NEXT_PUBLIC_APP_URL"] as const
const saved = Object.fromEntries(URL_VARS.map((k) => [k, process.env[k]]))

function loadGet(appUrl: string | undefined) {
  for (const k of URL_VARS) delete process.env[k]
  if (appUrl !== undefined) process.env.AUTH_URL = appUrl
  let GET!: (req: Request) => Promise<Response>
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    GET = require("@/app/api/cron/intermediation-report/route").GET
  })
  return GET
}

const req = () => new Request("https://www.shareo.com.br/api/cron/intermediation-report")

beforeEach(() => {
  jest.clearAllMocks()
  jest.spyOn(console, "warn").mockImplementation(() => {})
  mockFetchRows.mockResolvedValue([{ data: "2026-11-01", "cod locação": "b1" }])
  mockAdmins.mockResolvedValue([{ email: "fin@shareo.com.br", name: "Fin" }])
  mockSend.mockResolvedValue(undefined)
})

afterAll(() => {
  for (const k of URL_VARS) {
    if (saved[k] === undefined) delete process.env[k]
    else process.env[k] = saved[k]
  }
})

describe("cron/intermediation-report — só produção", () => {
  it("envia em produção (www.shareo.com.br)", async () => {
    const res = await loadGet("https://www.shareo.com.br")(req())
    expect(mockSend).toHaveBeenCalledTimes(1)
    expect(await res.json()).toMatchObject({ ok: true, rows: 1, sent: 1 })
  })

  it.each([
    ["staging", "https://staging.shareo.com.br"],
    ["alias de staging", "https://shareo-rouge.vercel.app"],
    ["sem URL configurada", undefined],
    ["apex sem www", "https://shareo.com.br"],
  ])("não envia nem consulta o banco em %s", async (_nome, url) => {
    const res = await loadGet(url)(req())
    expect(mockSend).not.toHaveBeenCalled()
    expect(mockFetchRows).not.toHaveBeenCalled()
    expect(await res.json()).toEqual({ ok: true, skipped: "not-production" })
  })
})
