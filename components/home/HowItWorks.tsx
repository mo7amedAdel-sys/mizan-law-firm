import { HOW_IT_WORKS } from '@/lib/constants'

export function HowItWorks() {
  return (
    <section className="section-py bg-primary text-white">
      <div className="container-content">
        <div className="max-w-xl">
          <p className="eyebrow eyebrow-dark">آلية العمل</p>
          <h2 className="heading-lg mt-3 text-white">خطوات بسيطة للبدء</h2>
        </div>
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((step) => (
            <li key={step.step} className="border-t border-gold/40 pt-5">
              <span className="font-serifAr text-2xl text-gold">{String(step.step).padStart(2, '0')}</span>
              <p className="mt-3 font-semibold text-white">{step.title}</p>
              <p className="mt-1.5 text-sm text-white/60">{step.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
