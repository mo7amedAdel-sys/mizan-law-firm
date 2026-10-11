import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

const SESSION_COOKIE = 'admin_session'
const MIN_AUTH_SECRET_LENGTH = 32

function secret() {
  const value = process.env.AUTH_SECRET
  if (!value || (process.env.NODE_ENV === 'production' && value.length < MIN_AUTH_SECRET_LENGTH)) {
    throw new Error('AUTH_SECRET is missing or too short')
  }
  return new TextEncoder().encode(value)
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  const isAdminArea = pathname.startsWith('/admin') && pathname !== '/admin/login'
  const isAdminApi = pathname.startsWith('/api/admin') && !pathname.startsWith('/api/admin/login')

  if (!isAdminArea && !isAdminApi) return NextResponse.next()

  const token = req.cookies.get(SESSION_COOKIE)?.value

  if (!token) {
    return redirectOrDeny(req, isAdminApi)
  }

  try {
    await jwtVerify(token, secret())
    return NextResponse.next()
  } catch {
    return redirectOrDeny(req, isAdminApi)
  }
}

function redirectOrDeny(req: NextRequest, isApi: boolean) {
  if (isApi) {
    return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })
  }
  const loginUrl = new URL('/admin/login', req.url)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}
