import type { Metadata } from 'next'
import Link from 'next/link'
import { Clock } from 'lucide-react'
import { PageHero } from '@/components/layout/PageHero'
import { db } from '@/lib/db'
import { BLOG_ACTIVE } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'المقالات القانونية',
  description: 'مقالات وشروحات قانونية عامة حول مختلف المجالات، تصلح كمرجع تعريفي أولي.',
  alternates: { canonical: '/blog' },
  // Not linked from nav/homepage/sitemap while empty (BLOG_ACTIVE = false in
  // lib/constants.ts) — keep it out of search results too until there is
  // real content, rather than indexing an empty section.
  robots: BLOG_ACTIVE ? { index: true, follow: true } : { index: false, follow: true },
}

export const revalidate = 300

export default async function BlogPage({
  searchParams,
}: {
  searchParams: { q?: string; category?: string }
}) {
  const q = searchParams.q?.trim()
  const category = searchParams.category

  const [articles, categories] = await Promise.all([
    db.article
      .findMany({
        where: {
          status: 'PUBLISHED',
          ...(q ? { title: { contains: q, mode: 'insensitive' } } : {}),
          ...(category ? { category: { slug: category } } : {}),
        },
        orderBy: { publishedAt: 'desc' },
        include: { category: true },
      })
      .catch(() => []),
    db.category.findMany().catch(() => []),
  ])

  return (
    <>
      <PageHero eyebrow="المقالات القانونية" title="مكتبة معرفية قانونية" description="محتوى تعريفي عام حول مواضيع قانونية شائعة — لا يُغني عن استشارة متخصصة." />

      <section className="section-py bg-background">
        <div className="container-content">
          <form className="flex flex-wrap gap-3" role="search">
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="ابحث في المقالات..."
              className="w-full max-w-sm rounded-sm border border-line bg-white px-4 py-2.5 text-sm focus:border-goldDark focus:outline-none focus:ring-1 focus:ring-goldDark"
            />
            <button type="submit" className="btn-primary">بحث</button>
          </form>

          {categories.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/blog" className={`rounded-sm border px-3 py-1.5 text-sm ${!category ? 'border-gold text-goldDark' : 'border-line text-muted'}`}>
                الكل
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/blog?category=${c.slug}`}
                  className={`rounded-sm border px-3 py-1.5 text-sm ${category === c.slug ? 'border-gold text-goldDark' : 'border-line text-muted'}`}
                >
                  {c.name}
                </Link>
              ))}
            </div>
          )}

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <Link key={a.id} href={`/blog/${a.slug}`} className="card flex flex-col bg-white hover:border-gold">
                {a.category && <span className="text-xs font-medium text-goldDark">{a.category.name}</span>}
                <h2 className="mt-2 text-lg font-semibold leading-snug text-ink">{a.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{a.excerpt}</p>
                <div className="mt-5 flex items-center gap-3 text-xs text-muted">
                  <span>{a.publishedAt ? new Date(a.publishedAt).toLocaleDateString('ar-EG') : ''}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {a.readingTime} دقائق
                  </span>
                </div>
              </Link>
            ))}
            {articles.length === 0 && <p className="text-muted">لا توجد مقالات مطابقة.</p>}
          </div>
        </div>
      </section>
    </>
  )
}
