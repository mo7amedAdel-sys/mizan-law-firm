import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { z } from 'zod'

const settingsSchema = z.record(z.string().max(2000))

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'غير مصرح.' }, { status: 401 })
  if (session.role !== 'OWNER') return NextResponse.json({ error: 'غير مسموح.' }, { status: 403 })

  const settings = await db.siteSetting.findMany()
  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]))
  return NextResponse.json({ settings: map })
}

export async function PUT(req: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'غير مصرح.' }, { status: 401 })
  if (session.role !== 'OWNER') return NextResponse.json({ error: 'غير مسموح.' }, { status: 403 })

  const body = await req.json().catch(() => null)
  const parsed = settingsSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'بيانات غير صحيحة.' }, { status: 400 })
  }

  try {
    await Promise.all(
      Object.entries(parsed.data).map(([key, value]) =>
        db.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } })
      )
    )
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Settings update error:', error)
    return NextResponse.json({ error: 'تعذر حفظ الإعدادات.' }, { status: 500 })
  }
}
