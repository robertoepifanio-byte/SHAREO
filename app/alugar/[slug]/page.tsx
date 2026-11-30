import { cache } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { canonicalCategoryPath } from "@/lib/category-url"
import { canonicalCategoryCityPath, listCategoryCities } from "@/lib/category-city"
import { categorySeoText } from "@/lib/category-seo"
import { Explorar, type SearchParams } from "@/app/itens/_Explorar"

type Props = {
  params:       Promise<{ slug: string }>
  searchParams: Promise<SearchParams>
}

// `cache`: generateMetadata e a página pedem a mesma categoria na mesma requisição.
const findCategory = cache((slug: string) =>
  prisma.category.findFirst({
    where:  { slug, parentId: null },
    select: { id: true, slug: true, name: true },
  }),
)

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { slug } = await params
  const categoria = await findCategory(slug).catch(() => null)
  if (!categoria) return { title: "Categoria não encontrada" }

  return {
    title:       `Alugar ${categoria.name} perto de você`,
    description: categorySeoText(categoria).description,
    // Fixo, também com ?sort= ou ?page=: toda variação de filtro conta para esta URL.
    alternates:  { canonical: canonicalCategoryPath(categoria) },
  }
}

export default async function AlugarCategoriaPage({ params, searchParams }: Props) {
  const { slug } = await params
  // Sem `.catch`: erro de banco deve virar 5xx, não 404 (o buscador descartaria a página por falha passageira).
  const categoria = await findCategory(slug)
  if (!categoria) notFound()

  const sp = await searchParams
  const cidades = await listCategoryCities(categoria.id).catch(() => [])
  return (
    <>
      <Explorar searchParams={Promise.resolve({ ...sp, categoryId: categoria.id })} viaSlug intro={categorySeoText(categoria).intro} />
      {cidades.length > 0 && (
        <nav aria-label={`Alugar ${categoria.name} por cidade`} className="mx-auto max-w-7xl px-4 pb-10">
          <h2 className="mb-3 text-base font-semibold text-foreground">Alugar {categoria.name.toLowerCase()} por cidade</h2>
          <ul className="flex flex-wrap gap-2">
            {cidades.map((c) => (
              <li key={`${c.city}-${c.state}`}>
                <Link
                  href={canonicalCategoryCityPath(categoria, c)}
                  className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-4 text-sm text-foreground hover:bg-background"
                >
                  {c.city}, {c.state} ({c.count})
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  )
}
