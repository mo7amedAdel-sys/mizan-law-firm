import { ShieldCheck, Lock, UserCheck, Compass } from 'lucide-react'
import { TRUST_INDICATORS } from '@/lib/constants'

const icons = [Compass, Lock, UserCheck, ShieldCheck]

export function TrustIndicators() {
  return (
    <section className="border-b border-line bg-white">
      <div className="container-content grid grid-cols-2 gap-8 py-10 sm:py-12 lg:grid-cols-4">
        {TRUST_INDICATORS.map((item, i) => {
          const Icon = icons[i]
          return (
            <div key={item.title} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-ink">{item.title}</p>
                <p className="mt-1 text-xs text-muted">{item.desc}</p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
