import Link from "next/link"
import type { BlogBlock } from "@/lib/blog"

const LINK = /\[([^\]]+)\]\((\/[^)\s]*)\)/g

/** Texto com `[rótulo](/rota)` → links internos; todo o resto fica como texto (React escapa). */
function Inline({ text }: { text: string }) {
  const parts: React.ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(LINK)) {
    parts.push(text.slice(last, m.index))
    parts.push(<Link key={m.index} href={m[2]} className="font-medium text-brand underline underline-offset-2">{m[1]}</Link>)
    last = m.index + m[0].length
  }
  parts.push(text.slice(last))
  return <>{parts}</>
}

export function PostBody({ blocks }: { blocks: BlogBlock[] }) {
  return (
    <div className="space-y-4 text-base leading-relaxed text-foreground">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "h2":
            return <h2 key={i} className="pt-4 text-xl font-bold text-primary">{b.text}</h2>
          case "p":
            return <p key={i}><Inline text={b.text} /></p>
          case "ul":
            return (
              <ul key={i} className="list-disc space-y-1.5 pl-6">
                {b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}
              </ul>
            )
          case "table":
            return (
              <div key={i} className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full min-w-[20rem] text-left text-sm">
                  <thead className="bg-surface">
                    <tr>{b.head.map((h, j) => <th key={j} scope="col" className="px-3 py-2 font-semibold">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, k) => (
                      <tr key={k} className="border-t border-border">
                        {r.map((c, j) => <td key={j} className="px-3 py-2">{c}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
        }
      })}
    </div>
  )
}
