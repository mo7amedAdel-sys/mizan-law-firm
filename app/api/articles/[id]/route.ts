import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { z } from 'zod'

const updateSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(200)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  excerpt: z.string().trim().min(10).max(400).optional(),
  content: z.string().trim().min(20).optional(),
  categoryId: z.string().trim().nullable().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
  readingTime: z.number().int().positive().optional(),
  metaTitle: z.string().trim().max(200).optional(),
  metaDesc: z.string().trim().max(300).optional(),
  coverImageUrl: z.string().trim().optional(),
})

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const article = await db.article.findUnique({ where: { id: params.id } })
  if (!article) return NextResponse.json({ error: 'المقال غير موجود' }, { status: 404 })
  return NextResponse.json({ article })
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  try {
    const existing = await db.article.findUnique({ where: { id: params.id } })
    if (!existing) return NextResponse.json({ error: 'المقال غير موجود' }, { status: 404 })

    const body = await req.json().catch(() => null)
    const parsed = updateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات غير صحيحة.' }, { status: 400 })
    }

    const data = parsed.data
    const willPublishNow = data.status === 'PUBLISHED' && existing.status !== 'PUBLISHED'

    const article = await db.article.update({
      where: { id: params.id },
      data: {
        ...data,
        coverImageUrl: data.coverImageUrl || undefined,
        publishedAt: willPublishNow ? new Date() : undefined,
      },
    })

    return NextResponse.json({ article })
  } catch (error) {
    console.error('Article PUT error:', error)
    return NextResponse.json({ error: 'تعذر تحديث المقال.' }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })
  if (session.role !== 'OWNER') return NextResponse.json({ error: 'غير مسموح.' }, { status: 403 })

  try {
    await db.article.delete({ where: { id: params.id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Article DELETE error:', error)
    return NextResponse.json({ error: 'تعذر حذف المقال.' }, { status: 500 })
  }
}
