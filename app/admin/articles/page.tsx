'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Trash2, Pencil } from 'lucide-react'
import { AdminShell } from '@/components/admin/AdminShell'

type ArticleRow = {
  id: string
  title: string
  slug: string
  status: 'DRAFT' | 'PUBLISHED'
  publishedAt: string | null
  updatedAt: string
}

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<ArticleRow[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    // Admin listing includes drafts, so we fetch directly rather than the
    // public /api/articles endpoint (which only returns published posts).
    const res = await fetch('/api/articles?admin=1')
    const data = await res.json()
    setArticles(data.articles || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function remove(id: string) {
    if (!confirm('هل أنت متأكد من حذف هذا المقال؟')) return
    await fetch(`/api/articles/${id}`, { method: 'DELETE' })
    setArticles((prev) => prev.filter((a) => a.id !== id))
  }

  return (
    <AdminShell title="المقالات">
      <div className="flex justify-end">
        <Link href="/admin/articles/new" className="btn-primary">
          <Plus className="h-4 w-4" aria-hidden="true" /> مقال جديد
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded border border-line bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-line bg-background text-right text-muted">
              <th className="px-4 py-3 font-medium">العنوان</th>
              <th className="px-4 py-3 font-medium">الحالة</th>
              <th className="px-4 py-3 font-medium">آخر تحديث</th>
              <th className="px-4 py-3 font-medium">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((a) => (
              <tr key={a.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 text-ink">{a.title}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-sm px-2 py-1 text-xs ${
                      a.status === 'PUBLISHED' ? 'bg-gold/10 text-goldDark' : 'bg-background text-muted'
                    }`}
                  >
                    {a.status === 'PUBLISHED' ? 'منشور' : 'مسودة'}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted">{new Date(a.updatedAt).toLocaleDateString('ar-EG')}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Link href={`/admin/articles/${a.id}`} className="text-muted hover:text-goldDark" aria-label="تعديل">
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <button type="button" onClick={() => remove(a.id)} className="text-muted hover:text-red-600" aria-label="حذف">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && articles.length === 0 && <p className="px-4 py-8 text-center text-sm text-muted">لا توجد مقالات بعد.</p>}
      </div>
    </AdminShell>
  )
}
