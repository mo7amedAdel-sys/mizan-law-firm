import Link from 'next/link'
import { ArrowLeft, Clock } from 'lucide-react'
import type { Article, Category } from '@prisma/client'

type ArticleWithCategory = Article & { category?: Category | null }

export function ArticlesPreview({ articles }: { articles: ArticleWithCategory[] }) {
  if (!articles.length) return null
  return (
    <section id="articles" className="section-py bg-white">
      <div className="container-content">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">المقالات القانونية</p>
            <h2 className="heading-lg mt-3">أحدث المقالات</h2>
          </div>
          <Link href="/blog" className="btn-ghost px-0 hover:px-0">
            جميع المقالات
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <Link key={a.id} href={`/blog/${a.slug}`} className="card flex flex-col hover:border-gold">
              {a.category && (
                <span className="text-xs font-medium text-goldDark">{a.category.name}</span>
              )}
              <h3 className="mt-2 text-lg font-semibold leading-snug text-ink">{a.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{a.excerpt}</p>
              <div className="mt-5 flex items-center gap-3 text-xs text-muted">
                <span>{a.publishedAt ? new Date(a.publishedAt).toLocaleDateString('ar-EG') : ''}</span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {a.readingTime} دقائق
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
