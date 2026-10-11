import type { Metadata } from 'next'
import { db } from '@/lib/db'
import { BLOG_ACTIVE, SITE } from '@/lib/constants'
import { Hero } from '@/components/home/Hero'
import { TrustIndicators } from '@/components/home/TrustIndicators'
import { ServicesGrid } from '@/components/home/ServicesGrid'
import { AboutPreview } from '@/components/home/AboutPreview'
import { WhyChooseUs } from '@/components/home/WhyChooseUs'
import { HowItWorks } from '@/components/home/HowItWorks'
import { AIAssistantSection } from '@/components/home/AIAssistantSection'
import { TestimonialsSection } from '@/components/home/TestimonialsSection'
import { ArticlesPreview } from '@/components/home/ArticlesPreview'
import { FAQPreview } from '@/components/home/FAQPreview'
import { FinalCTA } from '@/components/home/FinalCTA'

export const metadata: Metadata = {
  title: `${SITE.name} — محامي في دمياط وكفر سعد`,
  description: `${SITE.lawyerName}، محامي في دمياط وكفر سعد. استشارات قانونية، قضايا أسرة، صياغة ومراجعة عقود، وخدمات قانونية للأفراد والشركات.`,
  alternates: { canonical: '/' },
  keywords: [
    'محامي في كفر سعد',
    'محامي في دمياط',
    'مكتب محاماة في دمياط',
    'استشارات قانونية في دمياط',
    'محامي قضايا الأسرة',
    'محامي قضايا مدنية وتجارية',
    'محامي قضايا جنائية',
    'عادل فتح الله سليم',
    'عادل سليم',
    'عادل فتح الله',
    'مكتب المحامي عادل فتح الله سليم',
  ],
}

// Revalidate periodically so homepage content (services/articles/faq) stays fresh
// without hitting the database on every single request.
export const revalidate = 300

async function getHomeData() {
  // Each query is isolated so that if the database is not yet configured
  // (e.g. during initial setup) the page still renders with empty sections
  // instead of crashing.
  const [services, faqs, testimonials, articles] = await Promise.all([
    db.service.findMany({ orderBy: { order: 'asc' } }).catch(() => []),
    db.faq.findMany({ orderBy: { order: 'asc' }, take: 6 }).catch(() => []),
    db.testimonial.findMany({ orderBy: { order: 'asc' } }).catch(() => []),
    // Blog is not active yet — skip the query entirely rather than fetch
    // and then hide, keeping the route/API/admin CMS fully intact for when
    // it's switched on (see BLOG_ACTIVE in lib/constants.ts).
    BLOG_ACTIVE
      ? db.article
          .findMany({
            where: { status: 'PUBLISHED' },
            orderBy: { publishedAt: 'desc' },
            take: 3,
            include: { category: true },
          })
          .catch(() => [])
      : Promise.resolve([]),
  ])
  return { services, faqs, testimonials, articles }
}

export default async function HomePage() {
  const { services, faqs, testimonials, articles } = await getHomeData()

  return (
    <>
      <Hero />
      <TrustIndicators />
      <ServicesGrid services={services} />
      <AboutPreview />
      <WhyChooseUs />
      <HowItWorks />
      <AIAssistantSection />
      <TestimonialsSection testimonials={testimonials} />
      {BLOG_ACTIVE && <ArticlesPreview articles={articles} />}
      <FAQPreview faqs={faqs} />
      <FinalCTA />
    </>
  )
}
