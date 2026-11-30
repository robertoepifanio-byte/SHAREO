import Image from "next/image"
import Link from "next/link"
import { APP_VERSION } from "@/lib/version"

/**
 * Rodapé global do ShareO.
 * Fundo verde escuro (#007B3C) conforme identidade visual v1.0.
 * Texto branco/semi-transparente garante contraste WCAG AA.
 */
export function AppFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-brand" aria-label="Rodapé ShareO">
      <div className="container py-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">

          {/* Brand + tagline */}
          <div className="max-w-xs">
            <div className="inline-block rounded-lg overflow-hidden bg-white px-3 py-1.5">
              <Image
                src="/logos/shareo-logo.png"
                alt="ShareO"
                width={110}
                height={32}
                className="object-contain h-7 w-auto"
              />
            </div>
            <p className="mt-3 text-sm text-white">
              Por que comprar se você pode alugar?
            </p>
            <p className="mt-3 text-xs text-white/90">
              <strong className="text-white">Marketplace de geração de renda.</strong>{" "}
              Anuncie o que você tem e alugue o que você precisa.
            </p>
            <p className="mt-5 text-[11px] text-white/90">
              Desenvolvido por{" "}
              <a
                href="https://www.pratika.ia.br"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white hover:underline"
              >
                Pratika IA
              </a>
            </p>
          </div>

          {/* Links */}
          <nav
            aria-label="Links do rodapé"
            className="grid grid-cols-2 gap-8 md:flex md:gap-12"
          >
            <div className="flex flex-col gap-2">
              <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-white/90">
                Plataforma
              </p>
              <Link href="/itens"      className="text-sm text-white/90 hover:text-white transition-colors">Explorar itens</Link>
              <Link href="/itens/novo" className="text-sm text-white/90 hover:text-white transition-colors">Anunciar item</Link>
              <Link href="/reservas"   className="text-sm text-white/90 hover:text-white transition-colors">Minhas reservas</Link>
              <Link href="/mensagens"  className="text-sm text-white/90 hover:text-white transition-colors">Mensagens</Link>
            </div>

            <div className="flex flex-col gap-2">
              <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-white/90">
                Conta
              </p>
              <Link href="/login"    className="text-sm text-white/90 hover:text-white transition-colors">Entrar</Link>
              <Link href="/cadastro" className="text-sm text-white/90 hover:text-white transition-colors">Criar conta</Link>
              <Link href="/perfil"   className="text-sm text-white/90 hover:text-white transition-colors">Meu perfil</Link>
            </div>

            <div className="flex flex-col gap-2">
              <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-white/90">
                Suporte
              </p>
              <Link href="/sobre"           className="text-sm text-white/90 hover:text-white transition-colors">Sobre o Shareo</Link>
              <Link href="/comunidade"      className="text-sm text-white/90 hover:text-white transition-colors">Comunidade</Link>
              <Link href="/ajuda"           className="text-sm text-white/90 hover:text-white transition-colors">Central de ajuda</Link>
              <Link href="/ganhar"          className="text-sm text-white/90 hover:text-white transition-colors">Como ganhar</Link>
              <Link href="/blog"            className="text-sm text-white/90 hover:text-white transition-colors">Blog</Link>
              <Link href="/termos"          className="text-sm text-white/90 hover:text-white transition-colors">Termos de uso</Link>
              <Link href="/privacidade"     className="text-sm text-white/90 hover:text-white transition-colors">Privacidade</Link>
              <Link href="/seguranca"       className="text-sm text-white/90 hover:text-white transition-colors">Segurança</Link>
            </div>
          </nav>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col gap-3 border-t border-white/20 pt-6 md:flex-row md:items-center md:justify-between">
          <p className="text-xs text-white/90">
            © {year} ShareO · Todos os direitos reservados. · v{APP_VERSION}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/seguranca" className="flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-1 text-xs font-semibold text-white hover:border-white/40 transition-colors">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              Pagamento seguro
            </Link>
            <Link href="/seguranca" className="flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-1 text-xs font-semibold text-white hover:border-white/40 transition-colors">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
              Verificação de identidade
            </Link>
            <span className="flex items-center gap-1.5 rounded-md border border-white/20 px-3 py-1 text-xs font-semibold text-white">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22c-4-2-8-6-8-11V5l8-3 8 3v6c0 5-4 9-8 11z"/></svg>
              Economia circular
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
