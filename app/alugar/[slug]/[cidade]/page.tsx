import { cache } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { APP_URL } from "@/lib/app-url"
import { jsonLdScript } from "@/lib/jsonLd"
import { canonicalCategoryPath } from "@/lib/category-url"
import {
  canonicalCategoryCityPath, categoryCityIntro, categoryCityItemListJsonLd,
  citySlug, listCategoryCities, listCategoryCityItems,
} from "@/lib/category-city"
import { clip } from "@/lib/seo-text"
import { CategoryCityLinks } from "@/components/seo/CategoryCityLinks"
import { Explorar, type SearchParams } from "@/app/itens/_Explorar"

type Props = {
  params:       Promise<{ slug: string; cidade: string }>
  searchParams: Promise<SearchParams>
}

const find = cache(async (slug: string, cidade: string) => {
  const categoria = await prisma.category.findFirst({
    where:  { slug, parentId: null },
    select: { id: true, slug: true, name: true },
  })
  if (!categoria) return null
  const cidades = await listCategoryCities(categoria.id)
  const lugar = cidades.find((c) => citySlug(c.city, c.state) === cidade)
  return lugar ? { categoria, lugar, cidades } : null
})

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { slug, cidade } = await params
  const achou = await find(slug, cidade).catch(() => null)
  if (!achou) return { title: "Página não encontrada" }
  const { categoria, lugar } = achou
  const nome = categoria.name.toLowerCase()
  return {
    title:       `Alugar ${categoria.name} em ${lugar.city}, ${lugar.state}`,
    description: clip(
      `Alugue ${nome} em ${lugar.city} (${lugar.state}) de quem mora perto de você: ${lugar.count} ${lugar.count === 1 ? "anúncio disponível" : "anúncios disponíveis"}. Compare preços por dia e reserve no ShareO.`,
      160,
    ),
    alternates:  { canonical: canonicalCategoryCityPath(categoria, lugar) },
  }
}

export default async function AlugarCategoriaCidadePage({ params, searchParams }: Props) {
  const { slug, cidade } = await params
  // Sem `.catch`: erro de banco deve virar 5xx, não 404.
  const achou = await find(slug, cidade)
  if (!achou) notFound()
  const { categoria, lugar, cidades } = achou

  const sp = await searchParams
  const nome = categoria.name.toLowerCase()
  const itens = await listCategoryCityItems(categoria.id, lugar)
  const intro = categoryCityIntro(categoria, lugar, itens)
  const outras = cidades.filter((c) => citySlug(c.city, c.state) !== cidade)

  const jsonLd = {
    "@context": "https://schema.org",
    "@type":    "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início",                       item: APP_URL },
      { "@type": "ListItem", position: 2, name: `Alugar ${categoria.name}`,      item: `${APP_URL}${canonicalCategoryPath(categoria)}` },
      { "@type": "ListItem", position: 3, name: `${lugar.city}, ${lugar.state}`, item: `${APP_URL}${canonicalCategoryCityPath(categoria, lugar)}` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />
      {itens.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(categoryCityItemListJsonLd(itens, APP_URL)) }} />
      )}
      <Explorar
        searchParams={Promise.resolve({ ...sp, categoryId: categoria.id, city: lugar.city })}
        viaSlug
        intro={intro}
        heading={`Alugar ${categoria.name} em ${lugar.city}, ${lugar.state}`}
      />
      <CategoryCityLinks categoria={categoria} cidades={outras} titulo={`Alugar ${nome} em outras cidades`} />
    </>
  )
}
