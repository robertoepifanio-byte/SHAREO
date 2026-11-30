import { APP_URL } from "@/lib/app-url"
import { POST_FURADEIRA } from "@/content/blog/quanto-custa-alugar-furadeira"
import { POST_ALUGAR_OU_COMPRAR } from "@/content/blog/alugar-ou-comprar-ferramenta"
import { POST_GANHAR } from "@/content/blog/ganhar-dinheiro-alugando-o-que-esta-parado"

/** Trechos de texto aceitam `[rótulo](/rota)`; o resto é texto puro (sem HTML nos posts). */
export type BlogBlock =
  | { t: "h2"; text: string }
  | { t: "p"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "table"; head: string[]; rows: string[][] }

export type BlogPost = {
  slug:        string
  title:       string
  /** Até ~155 caracteres: vira meta description e resumo na listagem. */
  description: string
  /** `YYYY-MM-DD`, interpretado em UTC. */
  published:   string
  updated:     string
  body:        BlogBlock[]
}

/** Mais recente primeiro (o teste confere). Novo post = um arquivo em `content/blog/` + uma linha aqui (o teste confere). */
export const BLOG_POSTS: BlogPost[] = [POST_FURADEIRA, POST_ALUGAR_OU_COMPRAR, POST_GANHAR]

export const findBlogPost = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug)

/** Forma canônica: sitemap, `<link rel="canonical">` e links internos usam esta função. */
export const blogPostPath = (post: { slug: string }) => `/blog/${post.slug}`

export const formatBlogDate = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })

/** `Article` schema.org + migalhas; publisher é a organização (sem autor pessoa). */
export function blogPostJsonLd(post: BlogPost, baseUrl: string = APP_URL) {
  const url = `${baseUrl}${blogPostPath(post)}`
  return [
    {
      "@context":        "https://schema.org",
      "@type":           "Article",
      headline:          post.title,
      description:       post.description,
      datePublished:     post.published,
      dateModified:      post.updated,
      inLanguage:        "pt-BR",
      mainEntityOfPage:  url,
      author:    { "@type": "Organization", name: "ShareO", url: baseUrl },
      publisher: { "@type": "Organization", name: "ShareO", url: baseUrl, logo: { "@type": "ImageObject", url: `${baseUrl}/logos/shareo-logo.png` } },
    },
    {
      "@context": "https://schema.org",
      "@type":    "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início",    item: `${baseUrl}/` },
        { "@type": "ListItem", position: 2, name: "Blog",      item: `${baseUrl}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ]
}
