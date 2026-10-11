import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { SITE } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'سياسة الخصوصية',
  description: 'سياسة الخصوصية الخاصة بموقع مكتبنا القانوني وكيفية التعامل مع بيانات الزوار والعملاء.',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="سياسة الخصوصية" title={`سياسة الخصوصية — ${SITE.shortName}`} />
      <section className="section-py bg-white">
        <div className="container-content max-w-2xl space-y-8 leading-relaxed text-ink">
          <p className="rounded-sm border border-gold/30 bg-background px-4 py-3 text-sm text-muted">
            هذه سياسة عامة تصف كيفية تعامل هذا الموقع مع بياناتك فقط، وليست استشارة قانونية. يُنصح بمراجعتها
            من قِبل مستشار قانوني مختص قبل الاعتماد عليها بشكل نهائي.
          </p>

          <div>
            <h2 className="text-lg font-semibold">١. البيانات التي نجمعها</h2>
            <p className="mt-2 body-muted">
              نجمع فقط البيانات الضرورية للتواصل معك وتقديم الخدمة، مثل الاسم ورقم الهاتف والبريد الإلكتروني
              ومحتوى الرسالة التي ترسلها عبر نماذج التواصل أو حجز الاستشارة.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold">٢. سبب جمع البيانات</h2>
            <p className="mt-2 body-muted">تُستخدم البيانات للرد على استفسارك، وتنسيق مواعيد الاستشارات، وتقديم الخدمة القانونية المطلوبة.</p>
          </div>

          <div>
            <h2 className="text-lg font-semibold">٣. كيفية استخدام البيانات</h2>
            <p className="mt-2 body-muted">
              لا تتم مشاركة بياناتك مع أي طرف ثالث دون موافقتك، باستثناء ما يقتضيه القانون. يتم تخزين البيانات
              بشكل آمن ولا تُستخدم لأي غرض تسويقي دون إذن صريح.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold">٤. مساعد الحجز والتواصل الآلي</h2>
            <p className="mt-2 body-muted">
              قد تُحفظ محتويات محادثتك مع مساعد الحجز والتواصل الآلي على الموقع لغرض تقديم الرد وتحسين الخدمة.
              يُرجى عدم مشاركة بيانات حساسة داخل هذه المحادثة. المساعد لا يقدّم استشارة قانونية ولا يُنشئ علاقة
              محامٍ-موكل.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold">٥. ملفات تعريف الارتباط (Cookies) والتحليلات</h2>
            <p className="mt-2 body-muted">
              قد يستخدم الموقع مستقبلًا أدوات تحليلية مثل Google Analytics لفهم كيفية استخدام الزوار للموقع، دون
              ربط هذه البيانات بهويتك الشخصية. لا تُستخدم أي أدوات تحليلية في الوقت الحالي.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold">٦. التواصل بخصوص الخصوصية</h2>
            <p className="mt-2 body-muted">
              لأي استفسار متعلق بالخصوصية، يمكنك التواصل عبر البريد الإلكتروني: <span dir="ltr">{SITE.email}</span>
            </p>
          </div>

          <p className="text-sm text-muted">يتم تحديث هذه السياسة بشكل دوري بما يتوافق مع التطورات الفعلية في الموقع.</p>
        </div>
      </section>
    </>
  )
}
