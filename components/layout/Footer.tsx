import Image from 'next/image'
import Link from 'next/link'
import { Phone, Mail, MapPin, MessageCircle, Facebook, Clock } from 'lucide-react'
import { NAV_LINKS, SITE, whatsappLink } from '@/lib/constants'

const SERVICE_LINKS = [
  { href: '/services/legal-consultation', label: 'الاستشارات القانونية' },
  { href: '/services/family', label: 'قضايا الأسرة' },
  { href: '/services/contracts', label: 'صياغة ومراجعة العقود' },
  { href: '/services/business', label: 'خدمات الشركات والأعمال' },
  { href: '/services/civil-commercial', label: 'القضايا المدنية والتجارية' },
  { href: '/services/criminal', label: 'القضايا الجنائية' },
]

export function Footer() {
  return (
    <footer className="border-t border-line bg-primary text-white/85">
      <div className="container-content grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded border border-gold/50 bg-white">
              <Image src="/mizan-logo.jpeg" unoptimized alt={`${SITE.shortName} — شعار المكتب`} fill sizes="40px" className="object-contain p-1" />
            </span>
            <span className="font-serifAr text-base font-semibold text-white">{SITE.shortName}</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/65">{SITE.tagline}</p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold text-gold">التنقل</h3>
          <ul className="space-y-2.5 text-sm text-white/70">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-gold transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold text-gold">خدماتنا</h3>
          <ul className="space-y-2.5 text-sm text-white/70">
            {SERVICE_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-gold transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold text-gold">تواصل معنا</h3>
          <ul className="space-y-3 text-sm text-white/70">
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <a href={`tel:${SITE.phone}`} dir="ltr" className="hover:text-gold transition-colors">
                {SITE.phone}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="hover:text-gold transition-colors">
                تواصل عبر واتساب
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <a href={`mailto:${SITE.email}`} className="hover:text-gold transition-colors break-all">
                {SITE.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>{SITE.address}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>
                {SITE.workingDays}
                <br />
                {SITE.workingHours}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Facebook className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <a href={SITE.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-gold transition-colors">
                فيسبوك
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-content flex flex-col items-center justify-between gap-3 py-5 text-xs text-white/60 sm:flex-row">
          <p>© {new Date().getFullYear()} {SITE.shortName}. جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-gold transition-colors">سياسة الخصوصية</Link>
            <Link href="/terms" className="hover:text-gold transition-colors">الشروط والأحكام</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
