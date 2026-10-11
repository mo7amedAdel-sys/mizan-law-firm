import Link from 'next/link'
import Image from 'next/image'
import { MessageCircle, Phone } from 'lucide-react'
import { SITE, whatsappLink } from '@/lib/constants'

export function Hero() {
  return (
    <section id="hero" className="relative overflow-hidden bg-primary text-white">
      <div className="container-content grid gap-12 py-20 sm:py-24 lg:grid-cols-2 lg:items-center lg:py-32">
        <div className="animate-fadeUp">
          <p className="eyebrow eyebrow-dark">{SITE.name}</p>
          <h1 className="mt-4 font-serifAr text-4xl font-semibold leading-[1.45] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.45]">
            {SITE.tagline}
          </h1>
          <p className="mt-3 text-lg font-medium text-gold">{SITE.lawyerName}</p>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/70">
            نقدم خدمات قانونية متخصصة للأفراد والشركات مع الالتزام بالمهنية والسرية وحماية حقوق عملائنا وفقًا للقانون المصري.
          </p>

          <a href={`tel:${SITE.phone}`} dir="ltr" className="mt-5 inline-flex items-center gap-2 text-white/80 hover:text-gold transition-colors">
            <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
            <span className="text-base">{SITE.phone}</span>
          </a>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link href="/consultation" className="btn-gold-solid">
              احجز استشارة
            </Link>
            <Link href="/contact" className="btn border border-white/25 text-white hover:border-gold hover:text-gold">
              تواصل معنا
            </Link>
            <a
              href={whatsappLink('مرحبًا، أرغب في الاستفسار عن استشارة قانونية.')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn border border-white/25 text-white hover:border-gold hover:text-gold"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              واتساب
            </a>
          </div>
        </div>

        <div className="relative aspect-[4/5] w-full max-w-md justify-self-center lg:justify-self-end">
          <div className="absolute -inset-3 rounded border border-gold/25" aria-hidden="true" />
          <div className="relative h-full w-full overflow-hidden rounded bg-secondary/60">
            <Image
              src="https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=800&auto=format&fit=crop"
              alt="بيئة مكتب قانوني احترافية"
              fill
              sizes="(max-width: 1024px) 90vw, 420px"
              className="object-cover"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  )
}
