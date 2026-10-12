import type { Metadata } from 'next'
import { Noto_Kufi_Arabic, Noto_Sans_Arabic } from 'next/font/google'
import './globals.css'
import { SITE } from '@/lib/constants'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

const arabicSans = Noto_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
})

const arabicKufi = Noto_Kufi_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic-kufi',
  display: 'swap',
})

export const metadata: Metadata = {
  verification: {
    google: 'ssml2miYEawebTlljpAEsMHndX8cAjTBYnw9ZQaji0o',
  },

  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s | ${SITE.shortName}`,
  },
  description: `${SITE.name} — ${SITE.lawyerName}. ${SITE.experience}. خدمات قانونية للأفراد والشركات في دمياط وكفر سعد.`,
  openGraph: {
    type: 'website',
    locale: 'ar_EG',
    siteName: SITE.shortName,
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
  // app/favicon.ico, app/icon.png, app/apple-icon.png, and
  // app/opengraph-image.png (the real Mizan logo assets) are picked up
  // automatically by Next.js's file-based metadata convention — no
  // explicit `icons`/`openGraph.images` entries needed here.
}

// Attorney structured data (site-wide). Deliberately omits precise
// geo-coordinates (no confirmed Maps pin) and machine-readable opening
// hours (the approved "10 صباحًا إلى 12 مساءً" is ambiguous between noon
// and midnight — encoding a guess into structured data could misstate the
// real hours in search results, so the human-readable text on /contact is
// the source of truth instead).
const attorneyJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Attorney',
  name: SITE.lawyerName,
  alternateName: SITE.shortName,
  url: SITE.url,
  image: `${SITE.url}/opengraph-image.png`,
  telephone: SITE.phone,
  email: SITE.email,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'كفر سعد',
    addressRegion: 'دمياط',
    addressCountry: 'EG',
  },
  areaServed: ['دمياط', 'كفر سعد'],
  sameAs: [SITE.facebook],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
  lang="ar"
  dir="rtl"
  className={`${arabicSans.variable} ${arabicKufi.variable}`}
>
      <body className="font-arabic bg-background text-ink antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(attorneyJsonLd) }} />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:right-2 focus:z-[100] focus:rounded focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
        >
          تخطى إلى المحتوى الرئيسي
        </a>

        <Navbar />
        <main id="main-content">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
