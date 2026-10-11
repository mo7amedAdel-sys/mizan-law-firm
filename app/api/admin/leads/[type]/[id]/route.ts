import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { z } from 'zod'

const statusSchema = z.object({
  status: z.enum(['NEW', 'IN_REVIEW', 'CONTACTED', 'COMPLETED', 'CANCELLED']),
})

function isValidType(type: string): type is 'contact' | 'consultation' {
  return type === 'contact' || type === 'consultation'
}

export async function PATCH(req: Request, { params }: { params: { type: string; id: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'غير مصرح.' }, { status: 401 })

  if (!isValidType(params.type)) return NextResponse.json({ error: 'نوع غير صحيح' }, { status: 400 })

  const body = await req.json().catch(() => null)
  const parsed = statusSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'حالة غير صحيحة' }, { status: 400 })

  try {
    const updated =
      params.type === 'contact'
        ? await db.contactMessage.update({ where: { id: params.id }, data: { status: parsed.data.status } })
        : await db.consultation.update({ where: { id: params.id }, data: { status: parsed.data.status } })
    return NextResponse.json({ lead: updated })
  } catch (error) {
    console.error('Lead update error:', error)
    return NextResponse.json({ error: 'تعذر تحديث الحالة.' }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: { params: { type: string; id: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'غير مصرح.' }, { status: 401 })
  if (session.role !== 'OWNER') return NextResponse.json({ error: 'غير مسموح.' }, { status: 403 })

  if (!isValidType(params.type)) return NextResponse.json({ error: 'نوع غير صحيح' }, { status: 400 })

  try {
    if (params.type === 'contact') {
      await db.contactMessage.delete({ where: { id: params.id } })
    } else {
      await db.consultation.delete({ where: { id: params.id } })
    }
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Lead delete error:', error)
    return NextResponse.json({ error: 'تعذر حذف الطلب.' }, { status: 500 })
  }
}
