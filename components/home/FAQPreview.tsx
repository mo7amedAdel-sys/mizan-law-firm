import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Accordion } from '@/components/ui/Accordion'
import type { Faq } from '@prisma/client'

export function FAQPreview({ faqs }: { faqs: Faq[] }) {
  if (!faqs.length) return null
  return (
    <section id="faq" className="section-py bg-background">
      <div className="container-content max-w-3xl">
        <p className="eyebrow">الأسئلة الشائعة</p>
        <h2 className="heading-lg mt-3">إجابات سريعة على أكثر الأسئلة تكرارًا</h2>
        <div className="mt-10">
          <Accordion items={faqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer }))} />
        </div>
        <Link href="/faq" className="btn-ghost mt-6 px-0 hover:px-0">
          عرض جميع الأسئلة
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
