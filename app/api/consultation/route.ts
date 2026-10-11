import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { consultationSchema } from '@/lib/validations'
import { rateLimit, getClientKey } from '@/lib/rate-limit'

export async function POST(req: Request) {
  try {
    const clientKey = getClientKey(req)
    const limitResult = rateLimit(`consultation:${clientKey}`, 5, 10 * 60 * 1000)
    if (!limitResult.ok) {
      return NextResponse.json({ error: 'تم إرسال عدة طلبات. يرجى المحاولة لاحقًا.' }, { status: 429 })
    }

    const body = await req.json().catch(() => null)
    const parsed = consultationSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات غير صحيحة.' }, { status: 400 })
    }

    if (parsed.data.website) {
      return NextResponse.json({ ok: true })
    }

    const { name, phone, email, service, preferredDate, preferredTime, message } = parsed.data

    await db.consultation.create({
      data: {
        name,
        phone,
        email,
        service,
        preferredDate: preferredDate ? new Date(preferredDate) : null,
        preferredTime,
        message,
      },
    })
    await db.analyticsEvent.create({ data: { type: 'consultation_submit', path: '/consultation' } }).catch(() => null)

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Consultation route error:', error)
    return NextResponse.json({ error: 'تعذر إرسال الطلب. حاول مرة أخرى لاحقًا.' }, { status: 500 })
  }
}
