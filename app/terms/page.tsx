import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { SITE } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'الشروط والأحكام',
  description: `الشروط والأحكام الخاصة باستخدام موقع ${SITE.shortName} وخدماته.`,
  alternates: { canonical: '/terms' },
}

export default function TermsPage() {
  return (
    <>
      <PageHero eyebrow="الشروط والأحكام" title={`الشروط والأحكام — ${SITE.shortName}`} />
      <section className="section-py bg-white">
        <div className="container-content max-w-2xl space-y-8 leading-relaxed text-ink">
          <p className="rounded-sm border border-gold/30 bg-background px-4 py-3 text-sm text-muted">
            هذه شروط عامة تصف استخدام هذا الموقع فقط، وليست استشارة قانونية. يُنصح بمراجعتها من قِبل مستشار
            قانوني مختص قبل الاعتماد عليها بشكل نهائي.
          </p>

          <div>
            <h2 className="text-lg font-semibold">١. طبيعة المحتوى</h2>
            <p className="mt-2 body-muted">
              المحتوى المنشور على هذا الموقع، بما في ذلك مساعد الحجز والتواصل الآلي، يقدم معلومات عامة عن المكتب
              وخدماته لأغراض تعريفية فقط، ولا يُعد استشارة قانونية رسمية أو بديلاً عنها، ولا يُنشئ علاقة
              محامٍ-موكل.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold">٢. استخدام الموقع</h2>
            <p className="mt-2 body-muted">
              يوافق مستخدم الموقع على استخدامه للأغراض المشروعة فقط، وعلى تقديم بيانات صحيحة عند التواصل أو
              حجز استشارة.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold">٣. حدود المسؤولية</h2>
            <p className="mt-2 body-muted">
              لا يتحمل المكتب مسؤولية أي قرار يُتخذ بناءً على المحتوى العام المنشور على الموقع دون الحصول على
              استشارة قانونية مباشرة ومخصصة لحالتك.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold">٤. الملكية الفكرية</h2>
            <p className="mt-2 body-muted">جميع المحتويات المنشورة على هذا الموقع محمية بحقوق الملكية الفكرية ولا يجوز نسخها دون إذن.</p>
          </div>

          <p className="text-sm text-muted">يتم تحديث هذه الشروط بشكل دوري بما يتوافق مع التطورات الفعلية في الموقع.</p>
        </div>
      </section>
    </>
  )
}
