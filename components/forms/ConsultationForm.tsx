'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { consultationSchema, type ConsultationInput } from '@/lib/validations'
import { FieldWrapper, TextInput, TextArea, SelectInput } from '@/components/ui/FormField'
import { trackEvent } from '@/lib/analytics-client'
import { SITE } from '@/lib/constants'

const SERVICE_OPTIONS = [
  'الاستشارات القانونية',
  'قضايا الأسرة',
  'صياغة ومراجعة العقود',
  'خدمات الشركات والأعمال',
  'القضايا المدنية والتجارية',
  'القضايا الجنائية',
  'الخدمات القانونية للأفراد والشركات',
]

export function ConsultationForm() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ConsultationInput>({ resolver: zodResolver(consultationSchema) })

  async function onSubmit(data: ConsultationInput) {
    setStatus('submitting')
    setErrorMessage('')
    try {
      const res = await fetch('/api/consultation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || 'تعذر إرسال الطلب')
      }
      setStatus('success')
      trackEvent('consultation_submit')
      reset()
    } catch (err) {
      setStatus('error')
      setErrorMessage(err instanceof Error ? err.message : 'حدث خطأ غير متوقع')
    }
  }

  if (status === 'success') {
    return (
      <div className="flex flex-col items-center gap-3 rounded border border-gold/30 bg-white px-6 py-12 text-center">
        <CheckCircle2 className="h-10 w-10 text-gold" aria-hidden="true" />
        <p className="text-xl font-semibold text-ink">تم استلام طلب الاستشارة</p>
        <p className="max-w-sm text-sm text-muted">
          هذا طلب حجز وليس تأكيدًا نهائيًا للموعد. سيتواصل معك المكتب لتأكيد الموعد المناسب خلال أوقات العمل
          المعلنة.
        </p>
        <button type="button" onClick={() => setStatus('idle')} className="btn-ghost mt-2 px-0 hover:px-0">
          حجز طلب آخر
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">اتركه فارغًا</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper label="الاسم" htmlFor="name" required error={errors.name?.message}>
          <TextInput id="name" hasError={!!errors.name} {...register('name')} />
        </FieldWrapper>
        <FieldWrapper label="رقم الهاتف" htmlFor="phone" required error={errors.phone?.message}>
          <TextInput id="phone" dir="ltr" hasError={!!errors.phone} {...register('phone')} />
        </FieldWrapper>
      </div>

      <FieldWrapper label="البريد الإلكتروني" htmlFor="email" required error={errors.email?.message}>
        <TextInput id="email" type="email" dir="ltr" hasError={!!errors.email} {...register('email')} />
      </FieldWrapper>

      <FieldWrapper label="الخدمة المطلوبة" htmlFor="service" required error={errors.service?.message}>
        <SelectInput id="service" hasError={!!errors.service} {...register('service')} defaultValue="">
          <option value="" disabled>اختر الخدمة</option>
          {SERVICE_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </SelectInput>
      </FieldWrapper>

      <p className="rounded-sm border border-line bg-white px-4 py-3 text-sm text-muted">
        أوقات العمل: {SITE.workingDays} — {SITE.workingHours}. الوقت المفضل أدناه طلب أولي فقط، ويخضع لتأكيد
        المكتب حسب التوافر الفعلي.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper label="التاريخ المفضل" htmlFor="preferredDate" error={errors.preferredDate?.message}>
          <TextInput id="preferredDate" type="date" {...register('preferredDate')} />
        </FieldWrapper>
        <FieldWrapper label="الوقت المفضل (تقريبي)" htmlFor="preferredTime" error={errors.preferredTime?.message}>
          <TextInput id="preferredTime" placeholder="مثال: 11 صباحًا" {...register('preferredTime')} />
        </FieldWrapper>
      </div>

      <FieldWrapper label="تفاصيل إضافية" htmlFor="message" error={errors.message?.message}>
        <TextArea id="message" placeholder="اذكر أي تفاصيل تساعدنا على فهم حالتك (اختياري)" {...register('message')} />
      </FieldWrapper>

      {status === 'error' && (
        <p className="flex items-center gap-2 text-sm text-red-600" role="alert">
          <AlertCircle className="h-4 w-4" aria-hidden="true" /> {errorMessage}
        </p>
      )}

      <button type="submit" disabled={status === 'submitting'} className="btn-primary w-full sm:w-auto">
        {status === 'submitting' && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        إرسال طلب الاستشارة
      </button>
    </form>
  )
}
