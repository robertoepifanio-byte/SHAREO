import { citySlug, canonicalCategoryCityPath } from "@/lib/category-city"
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
