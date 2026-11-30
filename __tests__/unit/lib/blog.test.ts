import { readdirSync } from "fs"
import { join } from "path"
import { BLOG_POSTS, blogPostJsonLd, blogPostPath, findBlogPost, type BlogBlock } from "@/lib/blog"

const textsOf = (blocks: BlogBlock[]) =>
  blocks.flatMap((b) => (b.t === "ul" ? b.items : b.t === "table" ? b.rows.flat() : [b.text]))

describe("blog", () => {
  it("slugs são únicos e seguros para URL", () => {
    const slugs = BLOG_POSTS.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it("description cabe na meta description e datas são válidas e ordenadas", () => {
    for (const p of BLOG_POSTS) {
      expect(p.description.length).toBeLessThanOrEqual(160)
      expect(p.title.length).toBeLessThanOrEqual(80)
      expect(p.published).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(Number.isNaN(new Date(p.updated).getTime())).toBe(false)
      expect(p.updated >= p.published).toBe(true)
    }
    const datas = BLOG_POSTS.map((p) => p.published)
    expect([...datas].sort().reverse()).toEqual(datas)
  })

  it("todo arquivo de content/blog está registrado em BLOG_POSTS", () => {
    const arquivos = readdirSync(join(process.cwd(), "content/blog")).filter((f) => f.endsWith(".ts"))
    expect(BLOG_POSTS).toHaveLength(arquivos.length)
  })

  it("tabelas têm o mesmo número de colunas no cabeçalho e nas linhas", () => {
    for (const p of BLOG_POSTS)
      for (const b of p.body)
        if (b.t === "table") for (const r of b.rows) expect(r).toHaveLength(b.head.length)
  })

  it("links internos dos posts apontam para rotas existentes e não há link externo", () => {
    const ok = /^\/(alugar\/ferramentas|ganhar|itens(\/novo)?|termos|blog(\/[a-z0-9-]+)?)$/
    for (const p of BLOG_POSTS)
      for (const t of textsOf(p.body))
        for (const m of t.matchAll(/\[[^\]]+\]\(([^)]*)\)/g)) expect(m[1]).toMatch(ok)
  })

  it("JSON-LD usa a URL canônica e findBlogPost só acha slug conhecido", () => {
    const p = BLOG_POSTS[0]
    const [article, crumbs] = blogPostJsonLd(p, "https://x.test")
    expect(article).toMatchObject({ "@type": "Article", mainEntityOfPage: `https://x.test${blogPostPath(p)}`, datePublished: p.published })
    expect(crumbs.itemListElement[2].item).toBe(`https://x.test${blogPostPath(p)}`)
    expect(findBlogPost(p.slug)).toBe(p)
    expect(findBlogPost("nao-existe")).toBeUndefined()
  })
})
