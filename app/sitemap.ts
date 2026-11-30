import type { MetadataRoute } from "next"
import { prisma } from "@/lib/prisma"
import { canonicalItemPath } from "@/lib/item-url"
import { canonicalStorePath } from "@/lib/store-url"
import { canonicalCategoryPath } from "@/lib/category-url"
import { canonicalCategoryCityPath, listCategoryCities } from "@/lib/category-city"
import { APP_URL } from "@/lib/app-url"
import { BLOG_POSTS, blogPostPath } from "@/lib/blog"

export const dynamic = "force-dynamic"

const BASE = APP_URL

function maxDate(dates: (Date | null)[]): Date | undefined {
  const v = dates.filter((d): d is Date => d !== null)
  return v.length ? new Date(Math.max(...v.map((d) => d.getTime()))) : undefined
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [items, categories, lojas, ultimaPorDono] = await Promise.all([
    prisma.item.findMany({
      where:   { status: "AVAILABLE", isApproved: true, deletedAt: null },
      select:  { id: true, slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
      take:    1000,
    }),
    prisma.category.findMany({
      where:  { parentId: null },
      select: { id: true, slug: true },
    }),
    prisma.user.findMany({
      // 🪤 O sitemap publicava o que a própria página recusa ou não vale
      // rastrear. Duas condições faltavam:
      //   • `isActive` — vitrine de conta desativada devolve 404;
      //   • `items: { some: … }` — vitrine sem nenhum item renderiza um estado
      //     vazio de menos de 50 palavras. Thin content em volume corrói o
      //     orçamento de crawl das páginas que têm conteúdo de verdade.
      // A condição dos itens é a MESMA que a página usa para montar a grade —
      // sitemap e página precisam concordar sobre o que é "ter conteúdo".
      where: {
        slug:      { not: null },
        deletedAt: null,
        isActive:  true,
        items:     { some: { status: { in: ["AVAILABLE", "PAUSED", "DRAFT"] }, deletedAt: null } },
      },
      select:  { id: true, slug: true },
    }),
    // 🪤 lastmod honesto: a vitrine muda quando muda um anúncio dela, não quando o
    // sitemap é gerado. A mesma data de geração em todas as URLs ensina o Google a
    // ignorar o campo. Sem data real, o campo é omitido.
    prisma.item.groupBy({
      by:    ["ownerId"],
      where: { status: { in: ["AVAILABLE", "PAUSED", "DRAFT"] }, deletedAt: null },
      _max:  { updatedAt: true },
    }),
  ])

  const lojaMod             = new Map(ultimaPorDono.map((r) => [r.ownerId, r._max.updatedAt ?? undefined]))
  const cidadesPorCategoria = await Promise.all(categories.map((c) => listCategoryCities(c.id)))
  const modGeral            = items[0]?.updatedAt

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE,             lastModified: modGeral, changeFrequency: "daily",   priority: 1.0 },
    { url: `${BASE}/itens`,  lastModified: modGeral, changeFrequency: "hourly",  priority: 0.9 },
    { url: `${BASE}/ganhar`,                         changeFrequency: "monthly", priority: 0.5 },
  ]

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c, i) => ({
    url:             `${BASE}${canonicalCategoryPath(c)}`,
    lastModified:    maxDate(cidadesPorCategoria[i].map((x) => x.updatedAt)),
    changeFrequency: "daily" as const,
    priority:        0.7,
  }))

  // Categoria + cidade: só combinações com anúncio real (a lista vem do banco).
  const categoryCityRoutes: MetadataRoute.Sitemap = categories.flatMap((c, i) =>
    cidadesPorCategoria[i].map((place) => ({
      url:             `${BASE}${canonicalCategoryCityPath(c, place)}`,
      lastModified:    place.updatedAt ?? undefined,
      changeFrequency: "daily" as const,
      priority:        0.6,
    })),
  )

  const itemRoutes: MetadataRoute.Sitemap = items.map((i) => ({
    // Mesma fonte da forma canônica que a página declara. Mandar o id aqui e o
    // slug no canonical faria o buscador rastrear uma URL para ser mandado a
    // outra — trabalho desperdiçado de crawl em cada anúncio.
    url:             `${BASE}${canonicalItemPath(i)}`,
    lastModified:    i.updatedAt,
    changeFrequency: "weekly" as const,
    priority:        0.8,
  }))

  const lojaRoutes: MetadataRoute.Sitemap = lojas.map((u) => ({
    // Mesma fonte da forma canônica que a página declara.
    url:             `${BASE}${canonicalStorePath(u)}`,
    lastModified:    lojaMod.get(u.id),
    changeFrequency: "weekly" as const,
    priority:        0.6,
  }))

  const blogRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/blog`, lastModified: new Date(BLOG_POSTS.reduce((m, p) => (p.updated > m ? p.updated : m), "")), changeFrequency: "weekly", priority: 0.5 },
    ...BLOG_POSTS.map((p) => ({
      url:             `${BASE}${blogPostPath(p)}`,
      lastModified:    new Date(p.updated),
      changeFrequency: "monthly" as const,
      priority:        0.6,
    })),
  ]

  return [...staticRoutes, ...blogRoutes, ...categoryRoutes, ...categoryCityRoutes, ...itemRoutes, ...lojaRoutes]
}
