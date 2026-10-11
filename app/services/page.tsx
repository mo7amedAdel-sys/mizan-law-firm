import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { PageHero } from '@/components/layout/PageHero'
import { getServiceIcon } from '@/lib/icon-map'
import { db } from '@/lib/db'

export const metadata: Metadata = {
  title: 'خدماتنا القانونية',
  description: 'استشارات قانونية، قضايا الأسرة، صياغة ومراجعة العقود، خدمات الشركات والأعمال، والقضايا المدنية والتجارية والجنائية في دمياط وكفر سعد.',
  alternates: { canonical: '/services' },
}

export const revalidate = 300

export default async function ServicesPage() {
  const services = await db.service.findMany({ orderBy: { order: 'asc' } }).catch(() => [])

  return (
    <>
      <PageHero
        eyebrow="خدماتنا"
        title="مجالات ممارسة قانونية متخصصة"
        description="نقدم مجموعة من الخدمات القانونية المصممة لتغطية احتياجاتك القانونية بدقة ووضوح."
      />
      <section className="section-py bg-background">
        <div className="container-content grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => {
            const Icon = getServiceIcon(s.icon)
            return (
              <Link key={s.id} href={`/services/${s.slug}`} className="card group flex flex-col bg-white hover:border-gold">
                <span className="flex h-11 w-11 items-center justify-center rounded border border-gold/30 text-gold">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-lg font-semibold text-ink">{s.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{s.shortDesc}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-goldDark">
                  تفاصيل الخدمة
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            )
          })}
          {services.length === 0 && (
            <p className="text-muted">لا توجد خدمات مضافة بعد. يمكن إضافتها من لوحة تحكم الإدارة.</p>
          )}
        </div>
      </section>
    </>
  )
}
