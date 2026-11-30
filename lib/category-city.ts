/**
 * Vitrine de categoria por cidade: `/alugar/<categoria>/<cidade>-<uf>`.
 *
 * Só existe para combinações com anúncio real (AVAILABLE e aprovado): a lista vem do
 * banco, nunca de uma tabela fixa. Página sem anúncio devolve 404 e fica fora do sitemap.
 * Sitemap, canonical, links internos e a rota usam as funções deste arquivo.
 */
import { prisma } from "@/lib/prisma"

const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

export const citySlug = (city: string, state: string) => normalize(`${city}-${state}`)

export const canonicalCategoryCityPath = (
  category: { slug: string },
  place: { city: string; state: string },
) => `/alugar/${category.slug}/${citySlug(place.city, place.state)}`

export type CategoryCity = { city: string; state: string; count: number; updatedAt: Date | null }

/** Cidades com anúncio disponível na categoria, da mais cheia para a menos. */
export async function listCategoryCities(categoryId: string): Promise<CategoryCity[]> {
  const rows = await prisma.item.groupBy({
    by:     ["city", "state"],
    where:  { categoryId, status: "AVAILABLE", isApproved: true, deletedAt: null },
    _count: { _all: true },
    _max:   { updatedAt: true },
  })
  // Duas grafias da mesma cidade ("Natal"/"natal") viram uma página só.
  const porSlug = new Map<string, CategoryCity>()
  for (const r of rows) {
    const key = citySlug(r.city, r.state)
    const prev = porSlug.get(key)
    if (!prev) {
      porSlug.set(key, { city: r.city.trim(), state: r.state, count: r._count._all, updatedAt: r._max.updatedAt })
    } else {
      prev.count += r._count._all
      if (r._max.updatedAt && (!prev.updatedAt || r._max.updatedAt > prev.updatedAt)) prev.updatedAt = r._max.updatedAt
    }
  }
  return [...porSlug.values()].sort((a, b) => b.count - a.count || a.city.localeCompare(b.city))
}
