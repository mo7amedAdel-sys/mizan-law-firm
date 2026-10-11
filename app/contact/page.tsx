import type { Metadata } from 'next'
import { Phone, Mail, MapPin, MessageCircle, Clock, Facebook } from 'lucide-react'
import { PageHero } from '@/components/layout/PageHero'
import { ContactForm } from '@/components/forms/ContactForm'
import { SITE, whatsappLink } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'تواصل معنا',
  description: `تواصل مع مكتب ${SITE.shortName} للمحاماة في دمياط - كفر سعد عبر الهاتف أو واتساب أو البريد الإلكتروني.`,
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="تواصل معنا" title="نحن هنا لمساعدتك" description="اختر وسيلة التواصل الأنسب لك، وسنقوم بالرد في أقرب وقت." />

      <section className="section-py bg-white">
        <div className="container-content grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <ul className="space-y-5">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="text-sm text-muted">الهاتف</p>
                  <a href={`tel:${SITE.phone}`} dir="ltr" className="font-medium text-ink hover:text-goldDark">{SITE.phone}</a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="text-sm text-muted">واتساب</p>
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="font-medium text-ink hover:text-goldDark">
                    تواصل عبر واتساب
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="text-sm text-muted">البريد الإلكتروني</p>
                  <a href={`mailto:${SITE.email}`} className="font-medium text-ink hover:text-goldDark">{SITE.email}</a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="text-sm text-muted">العنوان</p>
                  <p className="font-medium text-ink">{SITE.address}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="text-sm text-muted">أوقات العمل</p>
                  <p className="font-medium text-ink">{SITE.workingDays}</p>
                  <p className="font-medium text-ink">{SITE.workingHours}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Facebook className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="text-sm text-muted">فيسبوك</p>
                  <a href={SITE.facebook} target="_blank" rel="noopener noreferrer" className="font-medium text-ink hover:text-goldDark">
                    صفحة المكتب على فيسبوك
                  </a>
                </div>
              </li>
            </ul>

            <p className="mt-8 rounded-sm border border-line bg-background px-4 py-3 text-sm text-muted">
              موقع المكتب على خرائط Google غير متاح حاليًا على الموقع. للوصول إلى العنوان، يُرجى التواصل عبر
              الهاتف أو واتساب.
            </p>
          </div>

          <div className="rounded border border-line bg-background p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-ink">أرسل رسالتك</h2>
            <p className="mt-1.5 text-sm text-muted">سيتم الرد خلال أوقات العمل المعلنة.</p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
