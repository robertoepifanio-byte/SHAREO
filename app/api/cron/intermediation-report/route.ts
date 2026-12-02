/**
 * GET /api/cron/intermediation-report
 * Executado no 1º dia de cada mês (fechamento automático).
 *
 * Gera o "Relatório de Intermediações" que a Contabilizei exige mensalmente
 * para sustentar que os 85% repassados ao proprietário não são receita da
 * ShareO (B3, ver docs/juridico/retorno-contabilizei-tributacao-2026-09-10.md).
 * Reaproveita a consulta do export administrativo (ADR-016), mas envia só as
 * colunas que a Contabilizei pediu — data, valores e documento do
 * proprietário — sem PII do locatário nem metadados de disputa, que não têm
 * função no relatório fiscal e não deveriam sair da plataforma por e-mail.
 *
 * SÓ EM PRODUÇÃO. O `vercel.json` é o mesmo nos dois projetos, então o cron
 * também dispara na staging — e lá o relatório sai com as reservas das
 * fixtures E2E, com assunto, remetente e nome de arquivo idênticos aos do
 * relatório fiscal real (01/12/2026: chegou um "novembro de 2026" só com
 * "Carlos Fixture Proprietario"). Encaminhado à Contabilizei, seria um
 * documento fiscal falso. A staging tem VERCEL_ENV=production, então o teste
 * é pela URL pública: qualquer coisa diferente de www.shareo.com.br pula.
 */
import { NextResponse, type NextRequest } from "next/server"
import { assertCronAuth } from "@/lib/auth/cron-guard"
import { fetchFinancialRows, getPreviousMonthWindow, getFinanceAdmins } from "@/lib/financial-export"
import { toCsv, CSV_BOM } from "@/lib/csv"
import { sendIntermediationReportEmail } from "@/lib/email"
import { APP_URL } from "@/lib/app-url"

const PRODUCTION_URL = "https://www.shareo.com.br"

export const runtime     = "nodejs"
export const maxDuration = 60

export async function GET(req: NextRequest) {
  const denied = assertCronAuth(req)
  if (denied) return denied

  if (APP_URL !== PRODUCTION_URL) {
    console.warn(`[cron/intermediation-report] pulado fora de produção (${APP_URL})`)
    return NextResponse.json({ ok: true, skipped: "not-production" })
  }

  const { firstDay, lastDay, monthLabel } = getPreviousMonthWindow()

  const [rows, admins] = await Promise.all([
    fetchFinancialRows(firstDay, lastDay),
    getFinanceAdmins(),
  ])

  const fiscalRows = rows.map((r) => ({
    "data":                        r["data"],
    "cod locação":                 r["cod locação"],
    "valor pago":                  r["valor pago"],
    "Comissão Shareo":             r["Comissão Shareo"],
    "Valor proprietário":          r["Valor proprietário"],
    "proprietario":                r["proprietario"],
    "cpf_cnpj_proprietario":       r["cpf_cnpj_proprietario"],
  }))
  const csv = CSV_BOM + toCsv(fiscalRows)
  const filename = `shareo-intermediacoes-${firstDay.toISOString().slice(0, 7)}.csv`

  const results = await Promise.allSettled(
    admins.map((admin) =>
      sendIntermediationReportEmail(admin.email, admin.name ?? "Admin", monthLabel, csv, filename)
    )
  )
  const failed = results.filter((r) => r.status === "rejected").length

  console.warn(`[cron/intermediation-report] ${monthLabel} — ${rows.length} transações, ${admins.length - failed}/${admins.length} e-mails enviados`)

  return NextResponse.json({ ok: true, month: monthLabel, rows: rows.length, sent: admins.length - failed, failed })
}
