import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { contactSchema } from '@/lib/validations'
import { rateLimit, getClientKey } from '@/lib/rate-limit'

export async function POST(req: Request) {
  try {
    const clientKey = getClientKey(req)
    const limitResult = rateLimit(`contact:${clientKey}`, 5, 10 * 60 * 1000)
    if (!limitResult.ok) {
      return NextResponse.json({ error: 'تم إرسال عدة طلبات. يرجى المحاولة لاحقًا.' }, { status: 429 })
    }

    const body = await req.json().catch(() => null)
    const parsed = contactSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات غير صحيحة.' }, { status: 400 })
    }

    // Honeypot: a filled "website" field means a bot submitted the form.
    if (parsed.data.website) {
      return NextResponse.json({ ok: true })
    }

    const { name, phone, email, serviceType, message } = parsed.data

    await db.contactMessage.create({ data: { name, phone, email, serviceType, message } })
    await db.analyticsEvent.create({ data: { type: 'contact_submit', path: '/contact' } }).catch(() => null)

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Contact route error:', error)
    return NextResponse.json({ error: 'تعذر إرسال الرسالة. حاول مرة أخرى لاحقًا.' }, { status: 500 })
  }
}
