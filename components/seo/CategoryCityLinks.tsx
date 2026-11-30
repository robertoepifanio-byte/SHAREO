import Link from "next/link"
import { canonicalCategoryCityPath, type CategoryCity } from "@/lib/category-city"

/** Links internos categoria → cidades (só cidades com anúncio real). */
export function CategoryCityLinks({ categoria, cidades, titulo }: {
  categoria: { slug: string; name: string }
  cidades:   CategoryCity[]
  titulo:    string
}) {
  if (cidades.length === 0) return null
  return (
    <nav aria-label={titulo} className="mx-auto max-w-7xl px-4 pb-10">
      <h2 className="mb-3 text-base font-semibold text-foreground">{titulo}</h2>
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
  )
}
