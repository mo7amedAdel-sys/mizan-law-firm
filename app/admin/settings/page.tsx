'use client'

import { useEffect, useState } from 'react'
import { Loader2, Save, CheckCircle2 } from 'lucide-react'
import { AdminShell } from '@/components/admin/AdminShell'
import { FieldWrapper, TextInput, TextArea } from '@/components/ui/FormField'

const FIELDS: { key: string; label: string; multiline?: boolean }[] = [
  { key: 'site_name', label: 'اسم المكتب' },
  { key: 'contact_phone', label: 'رقم الهاتف' },
  { key: 'whatsapp_number', label: 'رقم واتساب (بدون علامة +)' },
  { key: 'contact_email', label: 'البريد الإلكتروني' },
  { key: 'office_address', label: 'العنوان', multiline: true },
  { key: 'facebook_url', label: 'رابط فيسبوك' },
  { key: 'instagram_url', label: 'رابط إنستغرام' },
  { key: 'linkedin_url', label: 'رابط لينكدإن' },
]

export default function AdminSettingsPage() {
  const [values, setValues] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => setValues(d.settings || {}))
      .finally(() => setLoading(false))
  }, [])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    setSaving(false)
    setSaved(true)
  }

  async function onPasswordSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPasswordSaving(true)
    setPasswordMessage(null)

    try {
      const res = await fetch('/api/admin/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'تعذر تغيير كلمة المرور.')

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordMessage({ type: 'success', text: data.message || 'تم تغيير كلمة المرور بنجاح.' })
    } catch (error) {
      setPasswordMessage({ type: 'error', text: error instanceof Error ? error.message : 'تعذر تغيير كلمة المرور.' })
    } finally {
      setPasswordSaving(false)
    }
  }

  return (
    <AdminShell title="الإعدادات">
      {loading ? (
        <p className="text-sm text-muted">جاري التحميل...</p>
      ) : (
        <form onSubmit={onSubmit} className="max-w-xl space-y-5">
          <p className="rounded-sm border border-gold/30 bg-white px-4 py-3 text-sm text-muted">
            هذه الإعدادات تُخزّن في قاعدة البيانات وتُستخدم لاحقًا لتخصيص محتوى الموقع من هنا دون تعديل الكود.
            القيم الافتراضية الحالية للموقع تُقرأ من متغيرات البيئة إلى أن يتم حفظ قيمة هنا.
          </p>
          {FIELDS.map((f) => (
            <FieldWrapper key={f.key} label={f.label} htmlFor={f.key}>
              {f.multiline ? (
                <TextArea id={f.key} value={values[f.key] || ''} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} />
              ) : (
                <TextInput id={f.key} value={values[f.key] || ''} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} />
              )}
            </FieldWrapper>
          ))}

          <div className="flex items-center gap-3">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
              حفظ الإعدادات
            </button>
            {saved && (
              <span className="flex items-center gap-1.5 text-sm text-goldDark">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> تم الحفظ
              </span>
            )}
          </div>
        </form>
      )}

      <section className="mt-10 max-w-xl rounded border border-line bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-ink">تغيير كلمة المرور</h2>
        <p className="mt-2 text-sm text-muted">استخدم كلمة مرور جديدة لا تقل عن 12 حرفًا.</p>

        <form onSubmit={onPasswordSubmit} className="mt-5 space-y-5">
          <FieldWrapper label="كلمة المرور الحالية" htmlFor="current-password" required>
            <TextInput
              id="current-password"
              type="password"
              dir="ltr"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </FieldWrapper>
          <FieldWrapper label="كلمة المرور الجديدة" htmlFor="new-password" required>
            <TextInput
              id="new-password"
              type="password"
              dir="ltr"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </FieldWrapper>
          <FieldWrapper label="تأكيد كلمة المرور الجديدة" htmlFor="confirm-password" required>
            <TextInput
              id="confirm-password"
              type="password"
              dir="ltr"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </FieldWrapper>

          {passwordMessage && (
            <p role="alert" className={`text-sm ${passwordMessage.type === 'success' ? 'text-green-700' : 'text-red-600'}`}>
              {passwordMessage.text}
            </p>
          )}

          <button type="submit" disabled={passwordSaving} className="btn-primary">
            {passwordSaving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
            تغيير كلمة المرور
          </button>
        </form>
      </section>
    </AdminShell>
  )
}
