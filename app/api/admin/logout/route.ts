import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { destroySession, getSession } from '@/lib/auth'

export async function POST() {
  const session = await getSession()
  if (!session) {
    destroySession()
    return NextResponse.json({ error: 'غير مصرح.' }, { status: 401 })
  }

  try {
    await db.admin.update({
      where: { id: session.adminId },
      data: { sessionVersion: { increment: 1 } },
    })
    destroySession()
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Admin logout error:', error)
    return NextResponse.json({ error: 'تعذر تسجيل الخروج.' }, { status: 500 })
  }
}
