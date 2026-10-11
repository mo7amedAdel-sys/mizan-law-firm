import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MessageCircle, CheckCircle2 } from 'lucide-react'
import { PageHero } from '@/components/layout/PageHero'
import { getServiceIcon } from '@/lib/icon-map'
import { db } from '@/lib/db'
import { whatsappLink } from '@/lib/constants'

export const revalidate = 300

const CIVIL_COMMERCIAL_FALLBACK = {
  slug: 'civil-commercial',
  title: 'القضايا المدنية والتجارية',
  shortDesc: 'متابعة قانونية للقضايا المدنية والتجارية بخبرة ودقة.',
  fullDesc:
    'نتابع القضايا المدنية والتجارية بدراسة دقيقة للموقف القانوني، وشرح واضح للإجراءات والخيارات المتاحة في كل مرحلة.',
  includes: ['دراسة تفاصيل القضية', 'شرح الإجراءات القانونية', 'المتابعة والتمثيل القانوني'],
  clientNeeds: ['نزاع مدني أو تجاري قائم', 'استشارة قبل اتخاذ إجراء قانوني'],
  icon: 'landmark',
}

async function getService(slug: string) {
  const service = await db.service.findUnique({ where: { slug } }).catch(() => null)
  if (service || slug !== CIVIL_COMMERCIAL_FALLBACK.slug) return service
  return CIVIL_COMMERCIAL_FALLBACK
}

export async function generateStaticParams() {
  const services = await db.service.findMany({ select: { slug: true } }).catch(() => [])
  return services.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const service = await getService(params.slug)
  if (!service) return {}
  return {
    title: service.title,
    description: service.shortDesc,
    alternates: { canonical: `/services/${service.slug}` },
  }
}

export default async function ServiceDetailPage({ params }: { params: { slug: string } }) {
  const service = await getService(params.slug)
  if (!service) notFound()

  const Icon = getServiceIcon(service.icon)

  return (
    <>
      <PageHero eyebrow="خدماتنا" title={service.title} description={service.shortDesc} />

      <section className="section-py bg-white">
        <div className="container-content grid gap-12 lg:grid-cols-[1fr_320px]">
          <div>
            <span className="flex h-12 w-12 items-center justify-center rounded border border-gold/30 text-gold">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="heading-md mt-6">نظرة عامة على الخدمة</h2>
            <p className="body-muted mt-4 leading-relaxed">{service.fullDesc}</p>

            {service.clientNeeds.length > 0 && (
              <div className="mt-10">
                <h3 className="text-lg font-semibold text-ink">هذه الخدمة مناسبة لك إذا كنت تحتاج إلى:</h3>
                <ul className="mt-4 space-y-2.5">
                  {service.clientNeeds.map((need) => (
                    <li key={need} className="flex items-start gap-2.5 text-sm text-ink">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                      {need}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {service.includes.length > 0 && (
              <div className="mt-10">
                <h3 className="text-lg font-semibold text-ink">تشمل الخدمة</h3>
                <ul className="mt-4 space-y-2.5">
                  {service.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-ink">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="h-fit rounded border border-line bg-background p-6">
            <h3 className="font-semibold text-ink">مهتم بهذه الخدمة؟</h3>
            <p className="mt-2 text-sm text-muted">احجز استشارة أو تواصل معنا مباشرة لمناقشة تفاصيل حالتك.</p>
            <div className="mt-5 flex flex-col gap-3">
              <Link href="/consultation" className="btn-primary w-full">احجز استشارة</Link>
              <a
                href={whatsappLink(`مرحبًا، أرغب في الاستفسار عن خدمة: ${service.title}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold w-full"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> واتساب
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
