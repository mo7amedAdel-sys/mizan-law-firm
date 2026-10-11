import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { z } from 'zod'

// NOTE: this route is intentionally outside the /api/admin/* prefix (and so
// outside the middleware's automatic protection) because it also serves the
// public article list. The `admin=1` branch re-checks the session itself
// before returning unpublished drafts.

const articleInputSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(200)
    .regex(/^[a-z0-9-]+$/, 'الرابط يجب أن يحتوي على أحرف إنجليزية صغيرة وأرقام وشرطات فقط'),
  excerpt: z.string().trim().min(10).max(400),
  content: z.string().trim().min(20),
  categoryId: z.string().trim().optional().nullable(),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
  readingTime: z.number().int().positive().default(5),
  metaTitle: z.string().trim().max(200).optional(),
  metaDesc: z.string().trim().max(300).optional(),
  coverImageUrl: z.string().trim().url().optional().or(z.literal('')),
})

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q')?.trim()
    const category = searchParams.get('category')?.trim()
    const isAdminRequest = searchParams.get('admin') === '1'

    if (isAdminRequest) {
      const session = await getSession()
      if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })
      const articles = await db.article.findMany({
        orderBy: { updatedAt: 'desc' },
        include: { category: true },
      })
      return NextResponse.json({ articles })
    }

    const articles = await db.article.findMany({
      where: {
        status: 'PUBLISHED',
        ...(q ? { title: { contains: q, mode: 'insensitive' } } : {}),
        ...(category ? { category: { slug: category } } : {}),
      },
      orderBy: { publishedAt: 'desc' },
      include: { category: true },
    })
    return NextResponse.json({ articles })
  } catch (error) {
    console.error('Articles GET error:', error)
    return NextResponse.json({ error: 'تعذر تحميل المقالات.' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })
  }

  try {
    const body = await req.json().catch(() => null)
    const parsed = articleInputSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات غير صحيحة.' }, { status: 400 })
    }

    const data = parsed.data
    const existing = await db.article.findUnique({ where: { slug: data.slug } })
    if (existing) {
      return NextResponse.json({ error: 'الرابط (slug) مستخدم بالفعل.' }, { status: 409 })
    }

    const article = await db.article.create({
      data: {
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt,
        content: data.content,
        categoryId: data.categoryId || null,
        status: data.status,
        readingTime: data.readingTime,
        metaTitle: data.metaTitle,
        metaDesc: data.metaDesc,
        coverImageUrl: data.coverImageUrl || null,
        authorId: session.adminId,
        publishedAt: data.status === 'PUBLISHED' ? new Date() : null,
      },
    })

    return NextResponse.json({ article }, { status: 201 })
  } catch (error) {
    console.error('Articles POST error:', error)
    return NextResponse.json({ error: 'تعذر إنشاء المقال.' }, { status: 500 })
  }
}
