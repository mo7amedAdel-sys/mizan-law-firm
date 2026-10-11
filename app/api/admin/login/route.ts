import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { loginSchema } from '@/lib/validations'
import { createSession } from '@/lib/auth'
import { rateLimit, getClientKey } from '@/lib/rate-limit'

export async function POST(req: Request) {
  try {
    // Strict rate limit on login attempts to slow down brute-force attacks.
    const clientKey = getClientKey(req)
    const limitResult = rateLimit(`login:${clientKey}`, 8, 10 * 60 * 1000)
    if (!limitResult.ok) {
      return NextResponse.json({ error: 'عدد محاولات كبير. يرجى المحاولة لاحقًا.' }, { status: 429 })
    }

    const body = await req.json().catch(() => null)
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'بيانات الدخول غير صحيحة.' }, { status: 400 })
    }

    const { email, password } = parsed.data

    const admin = await db.admin.findUnique({ where: { email } })
    // Always compare against a hash (even a dummy one) to avoid leaking
    // via response-time whether the email exists.
    const validHash = admin?.passwordHash ?? '$2a$12$invalidsaltinvalidsaltinvalidsaltinvalidsaltinvalidsa'
    const passwordOk = await bcrypt.compare(password, validHash)

    if (!admin || !passwordOk) {
      return NextResponse.json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' }, { status: 401 })
    }

    await createSession({
      adminId: admin.id,
      email: admin.email,
      role: admin.role,
      sessionVersion: admin.sessionVersion,
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Admin login error:', error)
    return NextResponse.json({ error: 'حدث خطأ غير متوقع.' }, { status: 500 })
  }
}
