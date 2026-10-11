import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { ChatWidget } from '@/components/forms/ChatWidget'

export const metadata: Metadata = {
  title: 'مساعد الحجز والتواصل',
  description: 'اطرح استفسارك واحصل على توجيه لحجز استشارة أو التواصل المباشر مع مكتب ميزان للمحاماة.',
  alternates: { canonical: '/ai-assistant' },
}

export default function AiAssistantPage() {
  return (
    <>
      <PageHero
        eyebrow="مساعد الحجز والتواصل"
        title="مساعدك لحجز استشارة والتواصل مع المكتب"
        description="يساعدك هذا المساعد على حجز استشارة أو التواصل المباشر مع المكتب، ويقدّم معلومات عامة عن خدماتنا. هو ليس بديلاً عن استشارة قانونية، ولا يقدّم رأيًا قانونيًا في حالتك."
      />
      <section className="section-py bg-background">
        <div className="container-content max-w-2xl">
          <ChatWidget />
          <p className="mt-4 text-center text-xs text-muted">
            هذا المساعد لا يقدّم استشارة قانونية ولا يُنشئ علاقة محامٍ-موكل. لحالتك الفردية، احجز استشارة أو
            تواصل مباشرة مع المكتب. لا تشارك بيانات حساسة داخل المحادثة.
          </p>
        </div>
      </section>
    </>
  )
}
