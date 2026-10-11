import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { db } from '@/lib/db'

const SESSION_COOKIE = 'admin_session'
const MIN_AUTH_SECRET_LENGTH = 32

function secret() {
  const value = process.env.AUTH_SECRET
  if (!value || (process.env.NODE_ENV === 'production' && value.length < MIN_AUTH_SECRET_LENGTH)) {
    throw new Error('AUTH_SECRET is missing or too short')
  }
  return new TextEncoder().encode(value)
}

export type AdminSession = {
  adminId: string
  email: string
  role: 'OWNER' | 'EDITOR'
  sessionVersion: number
}

export async function createSession(payload: AdminSession) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(secret())

  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8, // 8 hours
  })
}

export async function getSession(): Promise<AdminSession | null> {
  const token = cookies().get(SESSION_COOKIE)?.value
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, secret())
    const tokenSessionVersion = payload.sessionVersion
    if (
      typeof payload.adminId !== 'string' ||
      typeof payload.email !== 'string' ||
      (payload.role !== 'OWNER' && payload.role !== 'EDITOR') ||
      (tokenSessionVersion !== undefined &&
        (typeof tokenSessionVersion !== 'number' ||
          !Number.isInteger(tokenSessionVersion) ||
          tokenSessionVersion < 0))
    ) {
      return null
    }

    const admin = await db.admin.findUnique({
      where: { id: payload.adminId },
      select: { sessionVersion: true },
    })
    if (!admin) return null

    const currentSessionVersion = tokenSessionVersion ?? 0
    if (currentSessionVersion !== admin.sessionVersion) return null

    return {
      adminId: payload.adminId,
      email: payload.email,
      role: payload.role,
      sessionVersion: currentSessionVersion,
    }
  } catch {
    return null
  }
}

export function destroySession() {
  cookies().delete(SESSION_COOKIE)
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE
