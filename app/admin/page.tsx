'use client'

import { useEffect, useState } from 'react'
import { Users, MessageCircle, Phone, CalendarCheck, Sparkles, Loader2 } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts'
import { AdminShell } from '@/components/admin/AdminShell'
import { KPICard } from '@/components/admin/KPICard'

type AnalyticsSummary = {
  totals: Record<string, number>
  daily: { date: string; count: number }[]
  byType: Record<string, number>
  topPages: { path: string; count: number }[]
  note: string
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AnalyticsSummary | null>(null)
  const [insight, setInsight] = useState<string>('')
  const [insightLoading, setInsightLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/analytics')
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null))

    fetch('/api/admin/insights')
      .then((r) => r.json())
      .then((d) => setInsight(d.insight))
      .catch(() => setInsight('تعذر تحميل التحليل الذكي.'))
      .finally(() => setInsightLoading(false))
  }, [])

  const totals = data?.totals

  return (
    <AdminShell title="نظرة عامة">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard label="نقرات واتساب (٣٠ يوم)" value={totals?.whatsappClicks ?? '—'} icon={MessageCircle} />
        <KPICard label="نقرات الاتصال" value={totals?.phoneClicks ?? '—'} icon={Phone} />
        <KPICard label="طلبات الاستشارة" value={totals?.consultationSubmits ?? '—'} icon={CalendarCheck} />
        <KPICard label="رسائل التواصل" value={totals?.contactSubmits ?? '—'} icon={Users} />
      </div>

      <p className="mt-4 text-xs text-muted">{data?.note}</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card bg-white">
          <h2 className="font-semibold text-ink">النشاط خلال آخر ٣٠ يومًا</h2>
          <div className="mt-4 h-64">
            {data ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.daily}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E1D8" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#C9A45C" strokeWidth={2} dot={false} name="أحداث" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted">جاري التحميل...</div>
            )}
          </div>
        </div>

        <div className="card bg-white">
          <h2 className="font-semibold text-ink">أكثر الصفحات نشاطًا</h2>
          <div className="mt-4 h-64">
            {data && data.topPages.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topPages} layout="vertical" margin={{ right: 10 }}>
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="path" width={90} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0B1628" radius={2} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted">لا توجد بيانات كافية بعد</div>
            )}
          </div>
        </div>
      </div>

      <div className="card mt-6 bg-white">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4.5 w-4.5 text-gold" aria-hidden="true" />
          <h2 className="font-semibold text-ink">تحليل ذكي للأداء</h2>
        </div>
        <p className="mt-1 text-xs text-muted">تحليل استرشادي مبني على الأحداث المسجلة فعليًا، وليس حقائق مضمونة.</p>
        <div className="mt-4 rounded-sm border border-line bg-background p-4 text-sm leading-relaxed text-ink">
          {insightLoading ? (
            <span className="flex items-center gap-2 text-muted">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> جاري التحليل...
            </span>
          ) : (
            insight
          )}
        </div>
      </div>
    </AdminShell>
  )
}
