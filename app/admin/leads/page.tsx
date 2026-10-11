'use client'

import { useEffect, useState, useCallback } from 'react'
import { Trash2, Search, X } from 'lucide-react'
import { AdminShell } from '@/components/admin/AdminShell'
import type { LeadRow } from '@/app/api/admin/leads/route'

const STATUS_LABELS: Record<string, string> = {
  NEW: 'جديد',
  IN_REVIEW: 'قيد المراجعة',
  CONTACTED: 'تم التواصل',
  COMPLETED: 'مكتمل',
  CANCELLED: 'ملغي',
}

const STATUS_OPTIONS = Object.keys(STATUS_LABELS)

const TYPE_LABELS: Record<string, string> = {
  contact: 'رسالة تواصل',
  consultation: 'طلب استشارة',
}

function getWhatsAppUrl(phone: string) {
  const normalized = phone.trim().replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
  const digits = normalized.replace(/\D/g, '')

  if (/^01[0125]\d{8}$/.test(digits)) return `https://wa.me/20${digits.slice(1)}`
  if (/^20(1[0125]\d{8})$/.test(digits)) return `https://wa.me/${digits}`
  return null
}

function displayValue(value: string | null | undefined) {
  return value?.trim() || 'غير محدد'
}

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<LeadRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [query, setQuery] = useState('')
  const [selectedLead, setSelectedLead] = useState<LeadRow | null>(null)

  useEffect(() => {
    if (!selectedLead) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedLead(null)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [selectedLead])

  const fetchLeads = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (statusFilter) params.set('status', statusFilter)
      if (query) params.set('q', query)
      const res = await fetch(`/api/admin/leads?${params.toString()}`)
      if (!res.ok) throw new Error(`Failed to fetch leads: ${res.status}`)
      const data = await res.json()
      setLeads(data.leads || [])
    } catch (fetchError) {
      console.error('Failed to load admin leads:', fetchError)
      setError('تعذر تحميل الطلبات. يرجى المحاولة مرة أخرى.')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, query])

  useEffect(() => {
    fetchLeads()
  }, [fetchLeads])

  async function updateStatus(lead: LeadRow, status: string) {
    setLeads((prev) => prev.map((l) => (l.id === lead.id && l.type === lead.type ? { ...l, status } : l)))
    await fetch(`/api/admin/leads/${lead.type}/${lead.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
  }

  async function removeLead(lead: LeadRow) {
    if (!confirm('هل أنت متأكد من حذف هذا الطلب؟')) return
    await fetch(`/api/admin/leads/${lead.type}/${lead.id}`, { method: 'DELETE' })
    setLeads((prev) => prev.filter((l) => !(l.id === lead.id && l.type === lead.type)))
  }

  return (
    <AdminShell title="الطلبات والاستشارات">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="بحث بالاسم أو الهاتف..."
            className="rounded-sm border border-line bg-white py-2 pe-9 ps-4 text-sm focus:border-goldDark focus:outline-none focus:ring-1 focus:ring-goldDark"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-sm border border-line bg-white px-3 py-2 text-sm focus:border-goldDark focus:outline-none focus:ring-1 focus:ring-goldDark"
        >
          <option value="">كل الحالات</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>

      <div className="mt-6 overflow-x-auto rounded border border-line bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-line bg-background text-right text-muted">
              <th className="px-4 py-3 font-medium">الاسم</th>
              <th className="px-4 py-3 font-medium">الهاتف</th>
              <th className="px-4 py-3 font-medium">الخدمة</th>
              <th className="px-4 py-3 font-medium">النوع</th>
              <th className="px-4 py-3 font-medium">التاريخ</th>
              <th className="px-4 py-3 font-medium">الحالة</th>
              <th className="px-4 py-3 font-medium">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={`${lead.type}-${lead.id}`} className="border-b border-line last:border-0">
                <td className="px-4 py-3 text-ink">{lead.name}</td>
                <td className="px-4 py-3 text-ink" dir="ltr">{lead.phone}</td>
                <td className="px-4 py-3 text-muted">{lead.service || '—'}</td>
                <td className="px-4 py-3 text-muted">{TYPE_LABELS[lead.type]}</td>
                <td className="px-4 py-3 text-muted">{new Date(lead.createdAt).toLocaleDateString('ar-EG')}</td>
                <td className="px-4 py-3">
                  <select
                    value={lead.status}
                    onChange={(e) => updateStatus(lead, e.target.value)}
                    className="rounded-sm border border-line bg-white px-2 py-1.5 text-xs focus:border-goldDark focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedLead(lead)}
                      className="whitespace-nowrap text-xs font-medium text-goldDark underline-offset-4 hover:underline focus:outline-none focus:ring-1 focus:ring-goldDark"
                    >
                      عرض التفاصيل
                    </button>
                    <button type="button" onClick={() => removeLead(lead)} className="text-muted hover:text-red-600" aria-label="حذف">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && error && (
          <div className="flex flex-col items-center gap-3 px-4 py-8 text-center" role="alert">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={fetchLeads}
              className="rounded-sm border border-goldDark px-4 py-2 text-sm text-ink hover:bg-background focus:outline-none focus:ring-1 focus:ring-goldDark"
            >
              إعادة المحاولة
            </button>
          </div>
        )}
        {!loading && !error && leads.length === 0 && <p className="px-4 py-8 text-center text-sm text-muted">لا توجد طلبات مطابقة.</p>}
        {loading && <p className="px-4 py-8 text-center text-sm text-muted">جاري التحميل...</p>}
      </div>

      {selectedLead && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedLead(null)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-details-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded border border-line bg-white p-5 shadow-xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <p className="mb-1 text-xs text-muted">{TYPE_LABELS[selectedLead.type]}</p>
                <h2 id="lead-details-title" className="font-serif text-xl text-ink">تفاصيل الطلب</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="rounded p-1 text-muted hover:bg-background hover:text-ink focus:outline-none focus:ring-1 focus:ring-goldDark"
                aria-label="إغلاق التفاصيل"
                autoFocus
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div><dt className="text-xs text-muted">الاسم</dt><dd className="mt-1 text-ink">{displayValue(selectedLead.name)}</dd></div>
              <div><dt className="text-xs text-muted">الهاتف</dt><dd className="mt-1" dir="ltr">{displayValue(selectedLead.phone)}</dd></div>
              <div><dt className="text-xs text-muted">البريد الإلكتروني</dt><dd className="mt-1 break-all" dir="ltr">{displayValue(selectedLead.email)}</dd></div>
              <div><dt className="text-xs text-muted">الخدمة</dt><dd className="mt-1 text-ink">{displayValue(selectedLead.service)}</dd></div>
              <div><dt className="text-xs text-muted">التاريخ المفضل</dt><dd className="mt-1 text-ink">{selectedLead.preferredDate ? new Date(selectedLead.preferredDate).toLocaleDateString('ar-EG') : 'غير محدد'}</dd></div>
              <div><dt className="text-xs text-muted">الوقت المفضل</dt><dd className="mt-1 text-ink">{displayValue(selectedLead.preferredTime)}</dd></div>
              <div><dt className="text-xs text-muted">تاريخ الإرسال</dt><dd className="mt-1 text-ink">{new Date(selectedLead.createdAt).toLocaleString('ar-EG')}</dd></div>
              <div><dt className="text-xs text-muted">الحالة</dt><dd className="mt-1 text-ink">{STATUS_LABELS[selectedLead.status] || selectedLead.status}</dd></div>
            </dl>

            <div className="mt-5 border-t border-line pt-4">
              <dt className="text-xs text-muted">الرسالة</dt>
              <dd className="mt-2 whitespace-pre-wrap rounded-sm bg-background p-3 text-sm leading-7 text-ink">{displayValue(selectedLead.message)}</dd>
            </div>

            {getWhatsAppUrl(selectedLead.phone) && (
              <a
                href={getWhatsAppUrl(selectedLead.phone) || undefined}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex rounded-sm bg-[#25D366] px-4 py-2 text-sm font-medium text-white hover:bg-[#20bd5a] focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2"
              >
                التواصل عبر واتساب
              </a>
            )}
          </section>
        </div>
      )}
    </AdminShell>
  )
}
