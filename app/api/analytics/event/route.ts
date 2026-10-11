import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { db } from '@/lib/db'
import { rateLimit, getClientKey } from '@/lib/rate-limit'
import { z } from 'zod'

const eventSchema = z.object({
  type: z.enum([
    'whatsapp_click',
    'phone_click',
    'contact_submit',
    'consultation_submit',
    'ai_message',
    'page_view',
  ]),
  path: z.string().trim().max(300).optional(),
  metadata: z.record(z.unknown()).optional(),
})

export async function POST(req: Request) {
  try {
    // Generous limit since this fires on routine clicks/pageviews.
    const clientKey = getClientKey(req)
    const limitResult = rateLimit(`event:${clientKey}`, 60, 60 * 1000)

    if (!limitResult.ok) {
      return NextResponse.json({ ok: false }, { status: 429 })
    }

    const body = await req.json().catch(() => null)
    const parsed = eventSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 })
    }

    // Intentionally not storing IP address or other identifying
    // information alongside the event.
    await db.analyticsEvent.create({
      data: {
        type: parsed.data.type,
        path: parsed.data.path,
        metadata: parsed.data.metadata as
          | Prisma.InputJsonValue
          | undefined,
      },
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Analytics event error:', error)

    // Never let analytics failures surface to the user.
    return NextResponse.json({ ok: false }, { status: 200 })
  }
}