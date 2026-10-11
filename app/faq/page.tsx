import type { Metadata } from 'next'
import type { Faq } from '@prisma/client'
import { PageHero } from '@/components/layout/PageHero'
import { Accordion } from '@/components/ui/Accordion'
import { db } from '@/lib/db'

export const metadata: Metadata = {
  title: 'الأسئلة الشائعة',
  description: 'إجابات على أكثر الأسئلة تكرارًا حول خدماتنا القانونية وآلية حجز الاستشارة.',
  alternates: { canonical: '/faq' },
}

export const revalidate = 300

export default async function FaqPage() {
  const faqs: Faq[] = await db.faq.findMany({ orderBy: { order: 'asc' } }).catch(() => [])

  const byCategory = faqs.reduce<Record<string, Faq[]>>((acc, f) => {
    acc[f.category] = acc[f.category] || []
    acc[f.category].push(f)
    return acc
  }, {})

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero eyebrow="الأسئلة الشائعة" title="إجابات على استفساراتك" />
      <section className="section-py bg-white">
        <div className="container-content max-w-3xl space-y-12">
          {Object.entries(byCategory).map(([category, items]) => (
            <div key={category}>
              <h2 className="heading-md">{category}</h2>
              <div className="mt-6">
                <Accordion items={items.map((f) => ({ id: f.id, question: f.question, answer: f.answer }))} />
              </div>
            </div>
          ))}
          {faqs.length === 0 && <p className="text-muted">لا توجد أسئلة مضافة بعد.</p>}
        </div>
      </section>
    </>
  )
}
