import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    if (!(await getSession())) {
      return NextResponse.json({ error: 'غير مصرح.' }, { status: 401 })
    }

    const since = new Date()
    since.setDate(since.getDate() - 30)

    type EventRow = { type: string; createdAt: Date; path: string | null }
    const events: EventRow[] = await db.analyticsEvent.findMany({
      where: { createdAt: { gte: since } },
      select: { type: true, createdAt: true, path: true },
    })

    // Daily buckets for the last 30 days.
    const dailyMap = new Map<string, number>()
    for (let i = 29; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      dailyMap.set(d.toISOString().slice(0, 10), 0)
    }
    for (const e of events) {
      const key = e.createdAt.toISOString().slice(0, 10)
      if (dailyMap.has(key)) dailyMap.set(key, (dailyMap.get(key) || 0) + 1)
    }
    const daily = Array.from(dailyMap.entries()).map(([date, count]) => ({ date, count }))

    const byType = events.reduce<Record<string, number>>((acc, e) => {
      acc[e.type] = (acc[e.type] || 0) + 1
      return acc
    }, {})

    const pathCounts = events.reduce<Record<string, number>>((acc, e) => {
      if (!e.path) return acc
      acc[e.path] = (acc[e.path] || 0) + 1
      return acc
    }, {})
    const topPages = Object.entries(pathCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([path, count]) => ({ path, count }))

    const [leadCount, consultationCount] = await Promise.all([
      db.contactMessage.count({ where: { createdAt: { gte: since } } }),
      db.consultation.count({ where: { createdAt: { gte: since } } }),
    ])

    return NextResponse.json({
      rangeDays: 30,
      totals: {
        events: events.length,
        whatsappClicks: byType.whatsapp_click || 0,
        phoneClicks: byType.phone_click || 0,
        contactSubmits: byType.contact_submit || 0,
        consultationSubmits: byType.consultation_submit || 0,
        aiMessages: byType.ai_message || 0,
        pageViews: byType.page_view || 0,
        contactMessagesTotal: leadCount,
        consultationsTotal: consultationCount,
      },
      daily,
      byType,
      topPages,
      note:
        'هذه الأرقام مبنية على أحداث تم تتبعها فعليًا داخل الموقع (نقرات، إرسال نماذج). لعرض إجمالي الزيارات ومصادر الزيارات بدقة (Google، مباشر، اجتماعي) يجب ربط الموقع بـ Google Analytics 4، حيث لا تُستبدل هذه الأرقام التجريبية ببيانات حقيقية إلا بعد الربط.',
    })
  } catch (error) {
    console.error('Admin analytics error:', error)
    return NextResponse.json({ error: 'تعذر تحميل بيانات التحليلات.' }, { status: 500 })
  }
}
