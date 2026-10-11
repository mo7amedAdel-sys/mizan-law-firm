'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { contactSchema, type ContactInput } from '@/lib/validations'
import { FieldWrapper, TextInput, TextArea, SelectInput } from '@/components/ui/FormField'
import { trackEvent } from '@/lib/analytics-client'

const SERVICE_OPTIONS = [
  'الاستشارات القانونية',
  'قضايا الأسرة',
  'صياغة ومراجعة العقود',
  'خدمات الشركات والأعمال',
  'القضايا المدنية والتجارية',
  'القضايا الجنائية',
  'الخدمات القانونية للأفراد والشركات',
  'أخرى',
]

export function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema) })

  async function onSubmit(data: ContactInput) {
    setStatus('submitting')
    setErrorMessage('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || 'تعذر إرسال الرسالة')
      }
      setStatus('success')
      trackEvent('contact_submit')
      reset()
    } catch (err) {
      setStatus('error')
      setErrorMessage(err instanceof Error ? err.message : 'حدث خطأ غير متوقع')
    }
  }

  if (status === 'success') {
    return (
      <div className="flex flex-col items-center gap-3 rounded border border-gold/30 bg-white px-6 py-10 text-center">
        <CheckCircle2 className="h-9 w-9 text-gold" aria-hidden="true" />
        <p className="text-lg font-semibold text-ink">تم إرسال رسالتك بنجاح</p>
        <p className="text-sm text-muted">سيتواصل معك فريقنا في أقرب وقت ممكن.</p>
        <button type="button" onClick={() => setStatus('idle')} className="btn-ghost mt-2 px-0 hover:px-0">
          إرسال رسالة أخرى
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {/* Honeypot field — hidden from real users, catches simple bots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">اتركه فارغًا</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <FieldWrapper label="الاسم" htmlFor="name" required error={errors.name?.message}>
        <TextInput id="name" hasError={!!errors.name} {...register('name')} />
      </FieldWrapper>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper label="رقم الهاتف" htmlFor="phone" required error={errors.phone?.message}>
          <TextInput id="phone" dir="ltr" hasError={!!errors.phone} {...register('phone')} />
        </FieldWrapper>
        <FieldWrapper label="البريد الإلكتروني" htmlFor="email" required error={errors.email?.message}>
          <TextInput id="email" type="email" dir="ltr" hasError={!!errors.email} {...register('email')} />
        </FieldWrapper>
      </div>

      <FieldWrapper label="نوع الخدمة" htmlFor="serviceType" error={errors.serviceType?.message}>
        <SelectInput id="serviceType" {...register('serviceType')} defaultValue="">
          <option value="" disabled>اختر نوع الخدمة</option>
          {SERVICE_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </SelectInput>
      </FieldWrapper>

      <FieldWrapper label="الرسالة" htmlFor="message" required error={errors.message?.message}>
        <TextArea id="message" hasError={!!errors.message} {...register('message')} />
      </FieldWrapper>

      {status === 'error' && (
        <p className="flex items-center gap-2 text-sm text-red-600" role="alert">
          <AlertCircle className="h-4 w-4" aria-hidden="true" /> {errorMessage}
        </p>
      )}

      <button type="submit" disabled={status === 'submitting'} className="btn-primary w-full sm:w-auto">
        {status === 'submitting' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        إرسال الرسالة
      </button>
    </form>
  )
}
