import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    if (!(await getSession())) {
      return NextResponse.json({ error: 'غير مصرح.' }, { status: 401 })
    }

    if (!process.env.AI_API_KEY) {
      return NextResponse.json({
        insight: 'تحليل الذكاء الاصطناعي غير مفعّل. أضف AI_API_KEY في متغيرات البيئة لتفعيل هذه الميزة.',
        generated: false,
      })
    }

    const since = new Date()
    since.setDate(since.getDate() - 30)
   const events = await db.analyticsEvent.groupBy({
  by: ['type'],
  _count: { type: true },
  where: { createdAt: { gte: since } },
})

    const summary = events.map((e) => `${e.type}: ${e._count.type}`).join('، ') || 'لا توجد بيانات كافية بعد'

    const anthropic = new Anthropic({ apiKey: process.env.AI_API_KEY })
    const response = await anthropic.messages.create({
      model: process.env.AI_MODEL || 'claude-sonnet-4-6',
      max_tokens: 300,
      system:
        'أنت محلل بيانات تكتب ملخصًا موجزًا بالعربية الفصحى لأداء موقع مكتب محاماة، بناءً على أحداث تم تتبعها فعليًا فقط. لا تخترع أرقامًا غير مذكورة. اذكر أن هذا تحليل استرشادي وليس حقائق مضمونة.',
      messages: [
        {
          role: 'user',
          content: `ملخص الأحداث خلال آخر 30 يومًا: ${summary}. اكتب فقرة قصيرة (3-4 أسطر) بالعربية تلخص هذا الأداء وتقترح ملاحظة عملية واحدة.`,
        },
      ],
    })

    const textBlock = response.content.find((b) => b.type === 'text')
    const insight = textBlock && 'text' in textBlock ? textBlock.text : 'تعذر توليد التحليل.'

    return NextResponse.json({ insight, generated: true })
  } catch (error) {
    console.error('AI insights error:', error)
    return NextResponse.json({ insight: 'تعذر توليد التحليل الذكي حاليًا.', generated: false }, { status: 200 })
  }
}
