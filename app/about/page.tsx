import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'
import { PageHero } from '@/components/layout/PageHero'
import { SITE } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'من نحن',
  description: 'تعرف على ميزان للمحاماة والاستشارات القانونية، ونهج الأستاذ عادل فتح الله سليم في التعامل مع العملاء والقضايا.',
  alternates: { canonical: '/about' },
}

const VALUES = [
  { title: 'الوضوح', desc: 'شرح كل موقف قانوني بلغة مفهومة بعيدًا عن التعقيد.' },
  { title: 'السرية', desc: 'التزام كامل بخصوصية معلومات وملفات كل عميل.' },
  { title: 'الدقة', desc: 'مراجعة تفصيلية لكل مستند وإجراء قانوني.' },
  { title: 'المتابعة', desc: 'تحديث دوري وواضح لحالة كل استشارة أو قضية.' },
]

const PRACTICE_AREAS = [
  'الاستشارات القانونية',
  'قضايا الأسرة',
  'صياغة ومراجعة العقود',
  'خدمات الشركات والأعمال',
  'القضايا المدنية والتجارية',
  'القضايا الجنائية',
  'الخدمات القانونية للأفراد والشركات',
]

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="من نحن"
        title="التزام قانوني قائم على الوضوح والثقة"
        description="نؤمن بأن الاستشارة القانونية الجيدة تبدأ بفهم دقيق لحالة كل عميل، وتنتهي بحل عملي وواضح."
      />

      <section className="section-py bg-white">
        <div className="container-content grid gap-12 lg:grid-cols-2 lg:items-center">
          {/* Neutral office imagery only — no portrait, per firm policy. */}
          <div className="relative aspect-[4/5] w-full max-w-md overflow-hidden rounded bg-background">
            <Image
              src="https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=800&auto=format&fit=crop"
              alt="بيئة العمل في مكتب ميزان للمحاماة"
              fill
              sizes="(max-width: 1024px) 90vw, 420px"
              className="object-cover"
            />
          </div>
          <div>
            <p className="eyebrow">نبذة</p>
            <h2 className="heading-md mt-3">{SITE.lawyerName}</h2>
            <p className="mt-1 text-sm text-goldDark">{SITE.lawyerTitle}</p>
            <p className="body-muted mt-5">{SITE.experience}.</p>
            <p className="body-muted mt-4">
              {SITE.name} مكتب قانوني يسعى إلى تقديم خدمات قانونية مهنية وموثوقة، من خلال فهم دقيق لاحتياجات
              عملائنا وتقديم حلول قانونية واضحة ومدروسة.
            </p>
          </div>
        </div>
      </section>

      <section className="section-py bg-background">
        <div className="container-content grid gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">فلسفتنا القانونية</p>
            <h2 className="heading-md mt-3">نهج مبني على الفهم قبل الحل</h2>
            <p className="body-muted mt-4">
              نؤمن بأن حماية الحقوق مسؤولية، والثقة أساس كل علاقة ناجحة، ونسعى دائمًا إلى التعامل مع كل قضية
              باهتمام وخصوصية والتزام مهني، وفقًا للقانون المصري.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {VALUES.map((v) => (
              <div key={v.title} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">{v.title}</p>
                  <p className="mt-1 text-sm text-muted">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-py bg-white">
        <div className="container-content">
          <p className="eyebrow">مجالات الممارسة</p>
          <h2 className="heading-md mt-3">المجالات القانونية التي نغطيها</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PRACTICE_AREAS.map((area) => (
              <li key={area} className="flex items-center gap-2.5 rounded-sm border border-line px-4 py-3 text-sm text-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                {area}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-background">
        <div className="container-content section-py flex flex-col items-center gap-5 text-center">
          <h2 className="heading-md max-w-md">هل ترغب في مناقشة قضيتك؟</h2>
          <Link href="/consultation" className="btn-primary">احجز استشارة</Link>
        </div>
      </section>
    </>
  )
}
