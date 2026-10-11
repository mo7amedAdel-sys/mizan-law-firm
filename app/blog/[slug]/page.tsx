import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Clock, Calendar } from 'lucide-react'
import { PageHero } from '@/components/layout/PageHero'
import { db } from '@/lib/db'
import { SITE } from '@/lib/constants'

export const revalidate = 300

async function getArticle(slug: string) {
  return db.article.findUnique({ where: { slug }, include: { category: true, author: true } }).catch(() => null)
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const article = await getArticle(params.slug)
  if (!article) return {}
  return {
    title: article.metaTitle || article.title,
    description: article.metaDesc || article.excerpt,
    alternates: { canonical: `/blog/${article.slug}` },
    openGraph: {
      type: 'article',
      title: article.metaTitle || article.title,
      description: article.metaDesc || article.excerpt,
      publishedTime: article.publishedAt?.toISOString(),
    },
  }
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const article = await getArticle(params.slug)
  if (!article || article.status !== 'PUBLISHED') notFound()

  const related = await db.article
    .findMany({
      where: { status: 'PUBLISHED', categoryId: article.categoryId ?? undefined, NOT: { id: article.id } },
      take: 3,
    })
    .catch(() => [])

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt?.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    author: { '@type': 'Organization', name: SITE.name },
    publisher: { '@type': 'Organization', name: SITE.name },
    mainEntityOfPage: `${SITE.url}/blog/${article.slug}`,
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero eyebrow={article.category?.name ?? 'مقال قانوني'} title={article.title} />

      <article className="section-py bg-white">
        <div className="container-content max-w-3xl">
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('ar-EG') : ''}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {article.readingTime} دقائق قراءة
            </span>
            {article.author && <span>بقلم: {article.author.name}</span>}
          </div>

          <div className="prose-legal mt-8 whitespace-pre-line leading-[1.9] text-ink">{article.content}</div>

          <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-6">
            <span className="text-sm text-muted">مشاركة المقال:</span>
            <a
              className="text-sm text-goldDark hover:underline"
              href={`https://wa.me/?text=${encodeURIComponent(article.title + ' - ' + SITE.url + '/blog/' + article.slug)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              واتساب
            </a>
            <a
              className="text-sm text-goldDark hover:underline"
              href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(SITE.url + '/blog/' + article.slug)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              X (تويتر)
            </a>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t border-line bg-background section-py">
          <div className="container-content">
            <h2 className="heading-md">مقالات ذات صلة</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((a) => (
                <Link key={a.id} href={`/blog/${a.slug}`} className="card bg-white hover:border-gold">
                  <h3 className="font-semibold text-ink">{a.title}</h3>
                  <p className="mt-2 text-sm text-muted line-clamp-2">{a.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
