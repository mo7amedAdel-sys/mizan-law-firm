import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, 'كلمة المرور الحالية مطلوبة.'),
    newPassword: z.string().min(12, 'كلمة المرور الجديدة يجب أن تكون 12 حرفًا على الأقل.').max(128),
    confirmPassword: z.string().min(1, 'تأكيد كلمة المرور مطلوب.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'كلمتا المرور الجديدتان غير متطابقتين.',
    path: ['confirmPassword'],
  })

export async function POST(req: Request) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'غير مصرح.' }, { status: 401 })

  try {
    const body = await req.json().catch(() => null)
    const parsed = passwordChangeSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات غير صحيحة.' }, { status: 400 })
    }

    const admin = await db.admin.findUnique({
      where: { id: session.adminId },
      select: { passwordHash: true },
    })
    if (!admin || !(await bcrypt.compare(parsed.data.currentPassword, admin.passwordHash))) {
      return NextResponse.json({ error: 'كلمة المرور الحالية غير صحيحة.' }, { status: 400 })
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12)
    await db.admin.update({
      where: { id: session.adminId },
      data: { passwordHash },
    })

    return NextResponse.json({ ok: true, message: 'تم تغيير كلمة المرور بنجاح.' })
  } catch (error) {
    console.error('Admin password change error:', error)
    return NextResponse.json({ error: 'تعذر تغيير كلمة المرور حاليًا.' }, { status: 500 })
  }
}
