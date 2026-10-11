import type { Testimonial } from '@prisma/client'
import { Quote } from 'lucide-react'

export function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  if (!testimonials.length) return null
  return (
    <section className="section-py bg-background">
      <div className="container-content">
        <p className="eyebrow">آراء العملاء</p>
        <h2 className="heading-lg mt-3">تجارب موثقة</h2>
        <p className="mt-3 text-sm text-muted">
          محتوى تجريبي لأغراض العرض — سيتم استبداله بتقييمات حقيقية بعد موافقة العملاء.
        </p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {testimonials.map((t) => (
            <div key={t.id} className="card relative">
              {t.isDemo && (
                <span className="absolute left-4 top-4 rounded-sm border border-gold/40 px-2 py-0.5 text-[10px] font-medium text-goldDark">
                  محتوى تجريبي
                </span>
              )}
              <Quote className="h-5 w-5 text-gold" aria-hidden="true" />
              <p className="mt-4 leading-relaxed text-ink">{t.content}</p>
              <p className="mt-4 text-sm font-medium text-ink">{t.name}{t.role ? ` — ${t.role}` : ''}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
