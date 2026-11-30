import { citySlug, canonicalCategoryCityPath, categoryCityIntro, categoryCityItemListJsonLd } from "@/lib/category-city"
import { buildSlug } from "@/utils/geo"

describe("citySlug", () => {
  it("normaliza acento, espaço e caixa", () => {
    expect(citySlug("São Gonçalo do Amarante", "RN")).toBe("sao-goncalo-do-amarante-rn")
    expect(citySlug(" Natal ", "RN")).toBe("natal-rn")
  })
  it("monta o caminho canônico", () => {
    expect(canonicalCategoryCityPath({ slug: "ferramentas" }, { city: "São Paulo", state: "SP" })).toBe("/alugar/ferramentas/sao-paulo-sp")
  })
})

describe("buildSlug: sem hífen duplo", () => {
  it("colapsa hífens de título com símbolo", () => {
    const s = buildSlug("Serra tico-tico Black&Decker - cortes", "Natal", "RN", "id1")
    expect(s).not.toMatch(/--/)
    expect(s).toBe("serra-tico-tico-blackdecker-cortes-em-natal-rn-id1")
  })
})

describe("página de cidade: ItemList e texto", () => {
  const itens = [
    { id: "a1", slug: "furadeira-em-natal-rn-a1", title: "Furadeira" },
    { id: "b2", slug: null, title: "Serra" },
  ]
  it("ItemList usa só os anúncios recebidos, com posição e URL canônica", () => {
    const j = categoryCityItemListJsonLd(itens, "https://x.test")
    expect(j["@type"]).toBe("ItemList")
    expect(j.itemListElement).toHaveLength(2)
    expect(j.itemListElement[0]).toMatchObject({ position: 1, name: "Furadeira", url: "https://x.test/itens/furadeira-em-natal-rn-a1" })
    expect(j.itemListElement[1].url).toBe("https://x.test/itens/b2")
  })
  it("texto cita a cidade, a contagem e títulos reais; singular com 1 anúncio", () => {
    const t = categoryCityIntro({ name: "Ferramentas" }, { city: "Natal", state: "RN", count: 2 }, itens)
    expect(t).toContain("Natal, RN")
    expect(t).toContain("Há 2 anúncios disponíveis")
    expect(t).toContain("Entre eles: Furadeira; Serra.")
    const um = categoryCityIntro({ name: "Ferramentas" }, { city: "Natal", state: "RN", count: 1 }, [])
    expect(um).toContain("Há 1 anúncio disponível")
    expect(um).not.toContain("Entre eles")
  })
})
