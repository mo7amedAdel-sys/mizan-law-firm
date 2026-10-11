'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Lock, Scale } from 'lucide-react'
import { TextInput, FieldWrapper } from '@/components/ui/FormField'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || 'تعذر تسجيل الدخول.')
      }
      router.push('/admin')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ غير متوقع.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-1px)] items-center justify-center bg-primary px-4 py-16">
      <div className="w-full max-w-sm rounded border border-white/10 bg-white p-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded border border-gold/40 text-gold">
            <Scale className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="text-lg font-semibold text-ink">لوحة تحكم الإدارة</h1>
          <p className="text-sm text-muted">سجّل الدخول للمتابعة</p>
        </div>

        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          <FieldWrapper label="البريد الإلكتروني" htmlFor="email" required>
            <TextInput id="email" type="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </FieldWrapper>
          <FieldWrapper label="كلمة المرور" htmlFor="password" required>
            <TextInput id="password" type="password" dir="ltr" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </FieldWrapper>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
            تسجيل الدخول
          </button>
        </form>
      </div>
    </div>
  )
}
