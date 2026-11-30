import type { BlogPost } from "@/lib/blog"

// Preços: anúncios públicos do ShareO em 30/11/2026 (34 anúncios ativos). Atualizar a data ao rever.
export const POST_FURADEIRA: BlogPost = {
  slug:        "quanto-custa-alugar-furadeira",
  title:       "Quanto custa alugar uma furadeira? Preços reais de ferramentas por dia",
  description: "Levantamos a diária de furadeira, escada, lavadora e outras ferramentas nos anúncios do ShareO. Veja as faixas de preço e por que elas variam.",
  published:   "2026-11-30",
  updated:     "2026-11-30",
  body: [
    { t: "p", text: "Quem precisa furar uma parede uma vez por ano não precisa comprar uma furadeira. Mas quanto custa alugar? Olhamos os anúncios públicos do ShareO em 30 de novembro de 2026 (34 anúncios ativos) e juntamos os preços por dia de cada ferramenta. São preços definidos por cada dono, não uma tabela do ShareO." },
    { t: "h2", text: "Furadeira: de R$ 9 a R$ 45 por dia" },
    { t: "p", text: "Há 6 furadeiras e parafusadeiras anunciadas. O valor mais comum é R$ 15 por dia (três anúncios: Bosch, DWT sem fio e Mondial de impacto). A mais barata é uma furadeira elétrica simples, a R$ 9, e a mais cara é uma Makita de 650 W, a R$ 45." },
    { t: "h2", text: "Preço por dia das outras ferramentas" },
    { t: "table", head: ["Ferramenta", "Anúncios", "Diária"], rows: [
      ["Furadeira e parafusadeira", "6", "R$ 9 a R$ 45"],
      ["Esmerilhadeira", "2", "R$ 10"],
      ["Soprador térmico", "1", "R$ 10"],
      ["Serras (tico-tico, mármore, copo)", "3", "R$ 15"],
      ["Máquina de solda inversora", "1", "R$ 15"],
      ["Escada de alumínio", "3", "R$ 20 a R$ 25"],
      ["Aparador de grama", "1", "R$ 30"],
      ["Motosserra", "1", "R$ 30"],
      ["Lavadora de alta pressão", "1", "R$ 35"],
      ["Pulverizador elétrico de pintura", "1", "R$ 60"],
      ["Roçadeira", "1", "R$ 70"],
    ] },
    { t: "p", text: "Com poucos anúncios por ferramenta, trate cada faixa como uma referência, não como preço de mercado." },
    { t: "h2", text: "Por que o preço muda de um anúncio para outro" },
    { t: "ul", items: [
      "Marca e potência: uma furadeira profissional custa mais por dia que uma doméstica.",
      "Acessórios incluídos: brocas, extensão, máscara de solda ou lâminas extras.",
      "Entrega ou retirada: cada dono combina a logística no anúncio.",
      "Estado e valor do equipamento: quanto mais cara a ferramenta, maior a diária.",
    ] },
    { t: "h2", text: "E se eu precisar por mais de um dia?" },
    { t: "p", text: "Alguns anúncios têm também preço por semana ou por mês. Quando existe, a opção aparece na página do item, e o valor total é calculado antes de você reservar." },
    { t: "h2", text: "Onde ver os preços de hoje" },
    { t: "p", text: "Os valores mudam quando os donos atualizam os anúncios. Veja as [ferramentas disponíveis para alugar](/alugar/ferramentas) com o preço atual e as fotos. Se você tem uma ferramenta parada em casa, veja [quanto dá para ganhar](/ganhar) alugando." },
  ],
}
