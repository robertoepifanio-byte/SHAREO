import type { BlogPost } from "@/lib/blog"

export const POST_ALUGAR_OU_COMPRAR: BlogPost = {
  slug:        "alugar-ou-comprar-ferramenta",
  title:       "Alugar ou comprar uma ferramenta? A conta para saber quando vale",
  description: "Uma conta simples para decidir entre alugar e comprar furadeira, escada ou lavadora: o ponto de equilíbrio em dias de uso, com exemplos.",
  published:   "2026-11-30",
  updated:     "2026-11-30",
  body: [
    { t: "p", text: "A pergunta certa não é “alugar é caro?”, e sim “quantos dias por ano eu vou usar?”. A conta cabe em uma linha." },
    { t: "h2", text: "O ponto de equilíbrio" },
    { t: "p", text: "Divida o preço de compra pela diária de aluguel. O resultado é o número de dias de uso a partir do qual comprar compensa." },
    { t: "p", text: "Exemplo: uma furadeira que custa R$ 300 para comprar (valor de exemplo; confira o preço que você achou) e uma diária de R$ 15, que é a mais comum nos anúncios de furadeira do ShareO. R$ 300 ÷ R$ 15 = 20 dias de uso. Abaixo disso, alugar sai mais barato." },
    { t: "table", head: ["Compra (exemplo)", "Diária", "Equilíbrio"], rows: [
      ["R$ 200", "R$ 15", "cerca de 13 dias"],
      ["R$ 300", "R$ 15", "20 dias"],
      ["R$ 600", "R$ 35", "cerca de 17 dias"],
    ] },
    { t: "p", text: "Os preços de compra acima são hipotéticos, só para mostrar a conta. Troque pelos valores que você encontrar e pela diária de um [anúncio de ferramenta](/alugar/ferramentas) perto de você." },
    { t: "h2", text: "O que a conta não mostra" },
    { t: "ul", items: [
      "Espaço: ferramenta comprada ocupa lugar em casa, e escada ou lavadora ocupam bastante.",
      "Manutenção: ferramenta parada também desgasta, e quem compra paga o conserto.",
      "Uso real: a maioria das pessoas usa uma furadeira poucas vezes por ano. Anote os seus usos dos últimos 12 meses antes de decidir.",
      "Deslocamento: alugar exige buscar e devolver, o que também custa tempo.",
    ] },
    { t: "h2", text: "Regra prática" },
    { t: "ul", items: [
      "Vai usar 1 a 3 vezes por ano, ou para uma reforma pontual: alugue.",
      "Usa todo mês ou toda semana, ou trabalha com isso: compre.",
      "Está em dúvida: alugue uma vez. O dinheiro economizado fica com você, e o uso real mostra se vale comprar.",
    ] },
    { t: "h2", text: "E quem já comprou e quase não usa?" },
    { t: "p", text: "Aí a conta vira ao contrário: a ferramenta parada pode render. Veja [quanto dá para ganhar](/ganhar) alugando o que você tem em casa." },
  ],
}
