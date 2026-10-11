import type { Metadata } from 'next'
import { Phone, MessageCircle } from 'lucide-react'
import { PageHero } from '@/components/layout/PageHero'
import { ConsultationForm } from '@/components/forms/ConsultationForm'
import { SITE, whatsappLink } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'احجز استشارة',
  description: 'احجز استشارة قانونية مع مكتب ميزان للمحاماة عبر النموذج أو الهاتف أو واتساب.',
  alternates: { canonical: '/consultation' },
}

export default function ConsultationPage() {
  return (
    <>
      <PageHero
        eyebrow="حجز استشارة"
        title="احجز استشارتك القانونية"
        description="الاستشارات تتم بحجز مسبق. عبّئ البيانات التالية، أو تواصل هاتفيًا أو عبر واتساب، وسنتواصل معك لتأكيد الموعد المناسب."
      />
      <section className="section-py bg-white">
        <div className="container-content grid gap-8 lg:grid-cols-[1fr_1.3fr]">
          <div className="space-y-4">
            <div className="rounded border border-line bg-background p-6">
              <h2 className="font-semibold text-ink">قنوات التواصل المباشر</h2>
              <p className="mt-2 text-sm text-muted">يمكنك أيضًا حجز استشارتك مباشرة عبر الهاتف أو واتساب.</p>
              <div className="mt-5 flex flex-col gap-3">
                <a href={`tel:${SITE.phone}`} dir="ltr" className="btn w-full border border-line text-ink hover:border-gold hover:text-goldDark">
                  <Phone className="h-4 w-4 text-gold" aria-hidden="true" /> {SITE.phone}
                </a>
                <a
                  href={whatsappLink('مرحبًا، أرغب في حجز استشارة قانونية.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold w-full"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" /> تواصل عبر واتساب
                </a>
              </div>
              <p className="mt-5 text-sm text-muted">
                أوقات العمل: {SITE.workingDays}
                <br />
                {SITE.workingHours}
              </p>
              <p className="mt-3 text-xs text-muted">
                الاستشارة الحضورية ليست خيارًا ثابتًا متاحًا دائمًا، وقد تُرتَّب حسب الظروف — يمكن مناقشة ذلك عند
                التواصل.
              </p>
            </div>
          </div>

          <div className="rounded border border-line bg-background p-6 sm:p-8">
            <ConsultationForm />
          </div>
        </div>
      </section>
    </>
  )
}
