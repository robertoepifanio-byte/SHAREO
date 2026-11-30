import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { AppHeader } from "@/components/layout/AppHeader"
import { PostBody } from "@/components/blog/PostBody"
import { BLOG_POSTS, blogPostJsonLd, blogPostPath, findBlogPost, formatBlogDate } from "@/lib/blog"
import { jsonLdScript } from "@/lib/jsonLd"

type Props = { params: Promise<{ slug: string }> }

// Posts são arquivos do repositório: só existem os slugs conhecidos, o resto é 404.
export const dynamicParams = false
export const generateStaticParams = () => BLOG_POSTS.map((p) => ({ slug: p.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = findBlogPost((await params).slug)
  if (!post) return { title: "Post não encontrado" }
  return {
    title:       post.title,
    description: post.description,
    alternates:  { canonical: blogPostPath(post) },
    openGraph:   { type: "article", title: post.title, description: post.description, publishedTime: post.published, modifiedTime: post.updated },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const post = findBlogPost((await params).slug)
  if (!post) notFound()

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="container py-10">
        <article className="mx-auto max-w-2xl">
          {blogPostJsonLd(post).map((j) => (
            <script key={j["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(j) }} />
          ))}
          <nav aria-label="Você está em" className="mb-4 text-sm text-muted-foreground">
            <Link href="/blog" className="underline underline-offset-2">Blog</Link>
          </nav>
          <h1 className="text-3xl font-extrabold leading-tight text-primary">{post.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Publicado em {formatBlogDate(post.published)}
            {post.updated !== post.published && ` · Atualizado em ${formatBlogDate(post.updated)}`}
          </p>
          <div className="mt-6"><PostBody blocks={post.body} /></div>
        </article>
      </main>
    </div>
  )
}
