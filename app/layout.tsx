import type { Metadata } from "next"
import { headers } from "next/headers"
import { Montserrat, Inter } from "next/font/google"
import { ThemedToaster } from "@/components/layout/ThemedToaster"
import { BottomNav } from "@/components/layout/BottomNav"
import { AppFooter } from "@/components/layout/AppFooter"
import { ServiceWorkerRegister } from "@/components/layout/ServiceWorkerRegister"
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics"
import { MetaPixel } from "@/components/analytics/MetaPixel"
import { GoogleTagManager } from "@/components/analytics/GoogleTagManager"
import { Providers } from "@/components/layout/Providers"
import { jsonLdScript } from "@/lib/jsonLd"
import { NOINDEX_ENABLED } from "@/lib/seo-flags"
import { APP_URL } from "@/lib/app-url"
import "./globals.css"

const montserrat = Montserrat({
  subsets:  ["latin"],
  variable: "--font-montserrat",
  weight:   ["600", "700", "800"],
  display:  "swap",
})

const inter = Inter({
  subsets:  ["latin"],
  variable: "--font-inter",
  weight:   ["400", "500", "600", "700"],
  display:  "swap",
})

// Fonte única da URL pública (lib/app-url.ts): já trata env vazia (PR do Dependabot)
// e evita o fallback `localhost:3000` que vazava para og:image e JSON-LD.
const BASE = APP_URL

export const metadata: Metadata = {
  title: {
    default:  "ShareO — Use Mais. Possua Menos.",
    template: "%s | ShareO",
  },
  description:
    "Marketplace de economia circular para aluguel local de itens entre pessoas e empresas em todo o Brasil.",
  metadataBase: new URL(BASE),
  // "./" resolve para a URL da própria página (sem query). Páginas que declaram
  // o próprio canonical (item, loja, pilotos) sobrescrevem este.
  alternates: { canonical: "./" },
  openGraph: {
    type:     "website",
    locale:   "pt_BR",
    siteName: "ShareO",
    images: [
      {
        url:    "/logos/og-image-v5.webp",
        width:  1200,
        height: 630,
        alt:    "ShareO — alugue ferramentas, eletrônicos, bikes e mais perto de você.",
      },
    ],
  },
  twitter: {
    card:   "summary_large_image",
    site:   "@shareo_br",
    images: ["/logos/og-image-v5.webp"],
  },
  // NEXT_PUBLIC_NOINDEX é ligada em STAGING: sem isso o Google indexa o host de
  // teste e racha autoridade com shareo.com.br antes mesmo do go-live.
  robots: {
    index:  !NOINDEX_ENABLED,
    follow: !NOINDEX_ENABLED,
  },
  appleWebApp: {
    capable:          true,
    title:            "ShareO",
    statusBarStyle:   "default",
  },
  icons: {
    icon:  "/logos/favicon-32-v4.png",
    apple: "/icons/shareo-logo.png",
  },
}

const orgJsonLd = {
  "@context":   "https://schema.org",
  "@type":      "Organization",
  name:         "ShareO",
  url:          BASE,
  logo:         `${BASE}/logos/shareo-logo.png`,
  description:  "Marketplace de economia circular para aluguel local de itens em todo o Brasil.",
  // Só perfis oficiais confirmados pelo fundador (Instagram e TikTok enviados por ele em 30/11/2026).
  sameAs:       [
    "https://www.youtube.com/@shareomarketplace",
    "https://www.linkedin.com/in/shareo-marketplace-8b5152419/",
    "https://www.instagram.com/shareomarketplace/",
    "https://www.tiktok.com/@shareo.marketplace",
  ],
  contactPoint: {
    "@type":       "ContactPoint",
    contactType:   "customer service",
    availableLanguage: "Portuguese",
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers()
  const nonce = headersList.get("x-nonce") ?? undefined

  return (
    <html lang="pt-BR" className={`${montserrat.variable} ${inter.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        {/* JSON-LD é data block (não executado) — CSP script-src não se aplica, nonce dispensável */}
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: jsonLdScript(orgJsonLd) }}
        />
        {/* Skip link — acessibilidade de teclado */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[9999] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-primary"
        >
          Pular para o conteúdo principal
        </a>
        {/* Padding bottom garante que o BottomNav não tape o conteúdo no mobile. */}
        <Providers nonce={nonce}>
          <div id="main-content" className="pb-[72px] md:pb-0">
            {children}
            <AppFooter />
          </div>
          <BottomNav />
          <ThemedToaster />
          <ServiceWorkerRegister />
          {/* GA4 — INERTE: travado por `GA4_LIBERADO = false` no componente.
              Definir NEXT_PUBLIC_GA_MEASUREMENT_ID não liga nada. */}
          <GoogleAnalytics nonce={nonce} />
          {/* Meta Pixel — inerte sem NEXT_PUBLIC_META_PIXEL_ID.
              ⚠️ Ligar exige parecer jurídico antes: compartilha dados com terceiro
              para uso publicitário dele. Ver components/analytics/MetaPixel.tsx. */}
          <MetaPixel nonce={nonce} />
          {/* GTM — ligado no go-live; ver o aviso da §5.2 no componente. */}
          <GoogleTagManager nonce={nonce} />
        </Providers>
    </body>
    </html>
  )
}
