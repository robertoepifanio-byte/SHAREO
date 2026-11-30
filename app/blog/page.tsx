import type { Metadata } from "next"
import Link from "next/link"
import { AppHeader } from "@/components/layout/AppHeader"
import { BLOG_POSTS, blogPostPath, formatBlogDate } from "@/lib/blog"

export const metadata: Metadata = {
  title:       "Blog",
  description: "Preços reais de aluguel, contas para decidir entre alugar e comprar, e como ganhar dinheiro alugando o que está parado em casa.",
  alternates:  { canonical: "/blog" },
}

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="container py-10">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-3xl font-extrabold text-primary">Blog do ShareO</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Quanto custa alugar, quando vale mais a pena alugar do que comprar e como ganhar com o que está parado em casa.
          </p>
          <ul className="mt-8 space-y-4">
            {BLOG_POSTS.map((p) => (
              <li key={p.slug}>
                <Link href={blogPostPath(p)} className="block rounded-lg border border-border bg-surface p-4 hover:bg-background">
                  <h2 className="text-lg font-semibold text-foreground">{p.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{formatBlogDate(p.published)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  )
}
