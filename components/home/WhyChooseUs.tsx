import { CheckCircle2 } from 'lucide-react'
import { WHY_CHOOSE_US } from '@/lib/constants'

export function WhyChooseUs() {
  return (
    <section className="section-py bg-background">
      <div className="container-content">
        <div className="max-w-xl">
          <p className="eyebrow">لماذا نحن</p>
          <h2 className="heading-lg mt-3">أسباب تجعلنا الخيار الأنسب لقضيتك</h2>
        </div>
        <div className="mt-12 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_US.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
              <div>
                <p className="font-semibold text-ink">{item.title}</p>
                <p className="mt-1 text-sm text-muted">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
