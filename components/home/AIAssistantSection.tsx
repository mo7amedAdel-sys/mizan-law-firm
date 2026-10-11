import Link from 'next/link'
import { Sparkles, ArrowLeft } from 'lucide-react'

export function AIAssistantSection() {
  return (
    <section className="section-py bg-white">
      <div className="container-content">
        <div className="grid gap-10 rounded border border-line bg-background p-8 sm:p-12 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded border border-gold/30 text-gold">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="heading-md mt-5">مساعد الحجز والتواصل</h2>
            <p className="body-muted mt-3 max-w-xl">
              يساعدك المساعد الآلي على حجز استشارة أو التواصل المباشر مع المكتب، ويقدّم معلومات عامة عن خدماتنا
              قبل تواصلك معنا.
            </p>
            <p className="mt-4 rounded-sm border border-gold/30 bg-white px-4 py-3 text-sm text-muted">
              هذا المساعد لا يقدّم استشارة قانونية ولا يُعد بديلاً عن التواصل المباشر مع المكتب.
            </p>
          </div>
          <Link href="/ai-assistant" className="btn-primary whitespace-nowrap">
            جرّب المساعد
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
