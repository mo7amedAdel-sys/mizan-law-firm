import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const faqs = await db.faq.findMany({ orderBy: { order: 'asc' } })
    return NextResponse.json({ faqs })
  } catch (error) {
    console.error('FAQ route error:', error)
    return NextResponse.json({ error: 'تعذر تحميل الأسئلة الشائعة.' }, { status: 500 })
  }
}
