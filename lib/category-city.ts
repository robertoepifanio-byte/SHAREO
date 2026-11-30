/**
 * Vitrine de categoria por cidade: `/alugar/<categoria>/<cidade>-<uf>`.
 *
 * Só existe para combinações com anúncio real (AVAILABLE e aprovado): a lista vem do
 * banco, nunca de uma tabela fixa. Página sem anúncio devolve 404 e fica fora do sitemap.
 * Sitemap, canonical, links internos e a rota usam as funções deste arquivo.
 */
import { prisma } from "@/lib/prisma"
import { canonicalItemPath } from "@/lib/item-url"

const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

export const citySlug = (city: string, state: string) => normalize(`${city}-${state}`)

export const canonicalCategoryCityPath = (
  category: { slug: string },
  place: { city: string; state: string },
) => `/alugar/${category.slug}/${citySlug(place.city, place.state)}`

export type CategoryCity = { city: string; state: string; count: number; updatedAt: Date | null }

/** Definição única de "anúncio público" desta vitrine: contagem, lista e ItemList não divergem. */
const PUBLIC_ITEM = { status: "AVAILABLE", isApproved: true, deletedAt: null } as const

/** Cidades com anúncio disponível na categoria, da mais cheia para a menos. */
export async function listCategoryCities(categoryId: string): Promise<CategoryCity[]> {
  const rows = await prisma.item.groupBy({
    by:     ["city", "state"],
    where:  { categoryId, ...PUBLIC_ITEM },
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

export type CategoryCityItem = { id: string; slug: string | null; title: string }

const LIST_MAX = 10

/** Anúncios mais recentes da categoria na cidade, para o `ItemList` e o texto da página. */
export async function listCategoryCityItems(
  categoryId: string,
  place: { city: string; state: string },
): Promise<CategoryCityItem[]> {
  return prisma.item.findMany({
    where: {
      categoryId, ...PUBLIC_ITEM,
      city:  { equals: place.city, mode: "insensitive" },
      state: place.state,
    },
    select:  { id: true, slug: true, title: true },
    orderBy: { createdAt: "desc" },
    take:    LIST_MAX,
  })
}

/** `ItemList` schema.org só com anúncios reais; URL pela mesma função do sitemap. */
export function categoryCityItemListJsonLd(items: CategoryCityItem[], baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type":    "ItemList",
    itemListElement: items.map((i, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name:     i.title,
      url:      `${baseUrl}${canonicalItemPath(i)}`,
    })),
  }
}

/** Texto da página de cidade: só fatos do banco (contagem e títulos), sem promessa. */
export function categoryCityIntro(
  category: { name: string },
  place: { city: string; state: string; count: number },
  items: CategoryCityItem[],
): string {
  const nome = category.name.toLowerCase()
  const onde = `${place.city}, ${place.state}`
  const qtd = place.count === 1 ? "Há 1 anúncio disponível" : `Há ${place.count} anúncios disponíveis`
  const exemplos = items.slice(0, 3).map((i) => i.title.trim()).filter(Boolean)
  const lista = exemplos.length > 0 ? ` Entre eles: ${exemplos.join("; ")}.` : ""
  return (
    `Procurando ${nome} para alugar em ${onde}? ${qtd} de pessoas da região.${lista} ` +
    `Compare os preços por dia, veja as fotos e reserve direto pelo ShareO, sem comprar o que você usa poucas vezes. ` +
    `Quem aluga paga só pelos dias de uso, e quem anuncia em ${place.city} ganha com o que estava parado em casa.`
  )
}
