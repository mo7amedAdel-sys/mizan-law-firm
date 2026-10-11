import { notFound } from 'next/navigation'
import { AdminShell } from '@/components/admin/AdminShell'
import { ArticleEditor } from '@/components/admin/ArticleEditor'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

export default async function EditArticlePage({ params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) notFound()

  const article = await db.article.findUnique({ where: { id: params.id } })
  if (!article) notFound()

  return (
    <AdminShell title="تعديل المقال">
      <ArticleEditor
        initial={{
          id: article.id,
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          content: article.content,
          status: article.status,
          readingTime: article.readingTime,
          metaTitle: article.metaTitle ?? '',
          metaDesc: article.metaDesc ?? '',
        }}
      />
    </AdminShell>
  )
}
