import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { chatMessageSchema } from '@/lib/validations'
import { rateLimit, getClientKey } from '@/lib/rate-limit'
import { SITE, whatsappLink } from '@/lib/constants'

export const runtime = 'nodejs'

const MAX_MESSAGES_PER_SESSION = 20

async function buildLocalReply(message: string) {
  const normalized = message.toLowerCase()

  if (normalized.includes('قضي') || normalized.includes('رأي') || normalized.includes('رأى') || normalized.includes('قانوني')) {
    return {
      content: 'لا يقدم هذا المساعد رأيًا أو تحليلًا قانونيًا مخصصًا لقضيتك. يرجى حجز استشارة أو التواصل مباشرة مع المحامي عبر الهاتف أو واتساب.',
      links: [
        { label: '📅 احجز استشارة', href: '/consultation' },
        { label: '📞 تواصل معنا', href: '/contact' },
        { label: '💬 واتساب', href: whatsappLink(), external: true },
      ],
    }
  }

  if (normalized.includes('خدم')) {
    const services = await db.service.findMany({ select: { title: true, slug: true }, orderBy: { order: 'asc' } }).catch(() => [])
    const servicesText = services.map((service) => `- ${service.title}: /services/${service.slug}`).join('\n')
    return servicesText
      ? { content: `يمكنك التعرف على خدمات المكتب من خلال الصفحات التالية:\n${servicesText}` }
      : { content: 'يمكنك التعرف على خدمات المكتب من صفحة الخدمات.' }
  }

  if (normalized.includes('حجز') || normalized.includes('استشار')) {
    return {
      content: 'لحجز استشارة، يرجى تعبئة نموذج الحجز. يمكنك أيضًا التواصل مباشرة مع المكتب عبر الهاتف أو واتساب.',
      links: [
        { label: '📅 احجز استشارة', href: '/consultation' },
        { label: '📞 تواصل معنا', href: '/contact' },
        { label: '💬 واتساب', href: whatsappLink(), external: true },
      ],
    }
  }

  if (normalized.includes('واتساب') || normalized.includes('تواصل')) {
    return {
      content: `للتواصل المباشر مع المكتب، يمكنك استخدام صفحة التواصل أو واتساب على الرقم ${SITE.whatsappDisplay}.`,
      links: [
        { label: '📞 تواصل معنا', href: '/contact' },
        { label: '💬 واتساب', href: whatsappLink(), external: true },
      ],
    }
  }

  if (normalized.includes('عنوان') || normalized.includes('مواعيد') || normalized.includes('عمل')) {
    return {
      content: 'عنوان المكتب: دمياط - مركز تفتيش كفر سعد\nأيام العمل: كل أيام الأسبوع ما عدا الخميس\nساعات العمل: من 10 صباحًا إلى 12 مساءً\nلمزيد من طرق التواصل وحجز الاستشارات:',
      links: [{ label: '📞 تواصل معنا', href: '/contact' }],
    }
  }

  return {
    content: 'أهلًا بك في مكتب المحامي عادل فتح الله سليم. يمكنني توجيهك إلى الخدمات القانونية أو حجز استشارة أو معلومات التواصل والعنوان. لا يقدم هذا المساعد استشارات قانونية مخصصة؛ يرجى حجز استشارة مع المحامي لمناقشة قضيتك.',
  }
}

export async function POST(req: Request) {
  try {
    // Rate limit per client IP: 15 messages / 5 minutes.
    const clientKey = getClientKey(req)
    const limitResult = rateLimit(`chat:${clientKey}`, 15, 5 * 60 * 1000)
    if (!limitResult.ok) {
      return NextResponse.json({ error: 'تم تجاوز الحد المسموح من الرسائل. حاول لاحقًا.' }, { status: 429 })
    }

    const body = await req.json().catch(() => null)
    const parsed = chatMessageSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'رسالة غير صحيحة.' }, { status: 400 })
    }
    const { message } = parsed.data
    let { sessionId } = parsed.data

    // Load or create the chat session and its history.
    let history: { role: 'user' | 'assistant'; content: string }[] = []
    if (sessionId) {
      const existing = await db.chatSession.findUnique({
        where: { id: sessionId },
        include: { messages: { orderBy: { createdAt: 'asc' } } },
      })
      if (existing) {
        const existingMessages: { role: string; content: string }[] = existing.messages ?? []
        history = existingMessages.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }))
      } else {
        sessionId = undefined
      }
    }
    if (!sessionId) {
      const created = await db.chatSession.create({ data: {} })
      sessionId = created.id
    }

    if (history.length >= MAX_MESSAGES_PER_SESSION) {
      return NextResponse.json(
        { error: 'انتهت هذه المحادثة. يرجى بدء محادثة جديدة أو التواصل معنا مباشرة.' },
        { status: 400 }
      )
    }

    await db.chatMessage.create({ data: { sessionId, role: 'user', content: message } })

    const reply = await buildLocalReply(message)

    await db.chatMessage.create({ data: { sessionId, role: 'assistant', content: reply.content } })

    return NextResponse.json({ reply: reply.content, links: reply.links ?? [], sessionId })
  } catch (error) {
    console.error('Chat route error:', error)
    return NextResponse.json({ error: 'حدث خطأ غير متوقع. حاول مرة أخرى لاحقًا.' }, { status: 500 })
  }
}
