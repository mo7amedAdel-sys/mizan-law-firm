import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getServiceIcon } from '@/lib/icon-map'
import type { Service } from '@prisma/client'

export function ServicesGrid({ services }: { services: Service[] }) {
  return (
    <section id="services" className="section-py bg-background">
      <div className="container-content">
        <div className="max-w-xl">
          <p className="eyebrow">خدماتنا</p>
          <h2 className="heading-lg mt-3">مجالات ممارسة قانونية متخصصة</h2>
          <p className="body-muted mt-4">نغطي مجموعة من المجالات القانونية الأساسية باهتمام دقيق بتفاصيل كل حالة.</p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => {
            const Icon = getServiceIcon(s.icon)
            return (
              <Link key={s.id} href={`/services/${s.slug}`} className="card group flex flex-col hover:border-gold">
                <span className="flex h-11 w-11 items-center justify-center rounded border border-gold/30 text-gold">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-ink">{s.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{s.shortDesc}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-goldDark">
                  اعرف المزيد
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
