import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export type LeadRow = {
  id: string
  type: 'contact' | 'consultation'
  name: string
  phone: string
  email: string
  service: string | null
  message: string | null
  preferredDate: string | null
  preferredTime: string | null
  status: string
  createdAt: string
}

export async function GET(req: Request) {
  if (!(await getSession())) {
    return NextResponse.json({ error: 'غير مصرح.' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') || undefined
  const q = searchParams.get('q')?.trim() || undefined

  const [contacts, consultations] = await Promise.all([
    db.contactMessage.findMany({
      where: {
        ...(status ? { status: status as never } : {}),
        ...(q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { phone: { contains: q } }] } : {}),
      },
      orderBy: { createdAt: 'desc' },
    }),
    db.consultation.findMany({
      where: {
        ...(status ? { status: status as never } : {}),
        ...(q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { phone: { contains: q } }] } : {}),
      },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  const leads: LeadRow[] = [
    ...contacts.map((c) => ({
      id: c.id,
      type: 'contact' as const,
      name: c.name,
      phone: c.phone,
      email: c.email,
      service: c.serviceType,
      message: c.message,
      preferredDate: null,
      preferredTime: null,
      status: c.status,
      createdAt: c.createdAt.toISOString(),
    })),
    ...consultations.map((c) => ({
      id: c.id,
      type: 'consultation' as const,
      name: c.name,
      phone: c.phone,
      email: c.email,
      service: c.service,
      message: c.message,
      preferredDate: c.preferredDate?.toISOString() ?? null,
      preferredTime: c.preferredTime,
      status: c.status,
      createdAt: c.createdAt.toISOString(),
    })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  return NextResponse.json({ leads })
}
