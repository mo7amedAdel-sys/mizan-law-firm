'use client'

import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts'
import { AdminShell } from '@/components/admin/AdminShell'

type AnalyticsSummary = {
  totals: Record<string, number>
  daily: { date: string; count: number }[]
  byType: Record<string, number>
  topPages: { path: string; count: number }[]
  note: string
}

const TYPE_LABELS: Record<string, string> = {
  whatsapp_click: 'نقرات واتساب',
  phone_click: 'نقرات الاتصال',
  contact_submit: 'نماذج تواصل',
  consultation_submit: 'طلبات استشارة',
  ai_message: 'رسائل المساعد الذكي',
  page_view: 'مشاهدات صفحة',
}

const COLORS = ['#0B1628', '#C9A45C', '#725B38', '#6B7280', '#111827', '#A9843F']

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsSummary | null>(null)

  useEffect(() => {
    fetch('/api/admin/analytics')
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null))
  }, [])

  const pieData = data ? Object.entries(data.byType).map(([type, count]) => ({ name: TYPE_LABELS[type] || type, value: count })) : []

  return (
    <AdminShell title="التحليلات">
      <div className="rounded-sm border border-gold/30 bg-white px-4 py-3 text-sm text-muted">
        {data?.note || 'جاري تحميل البيانات...'}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card bg-white">
          <h2 className="font-semibold text-ink">الأحداث خلال آخر ٣٠ يومًا</h2>
          <div className="mt-4 h-72">
            {data ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.daily}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E1D8" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#C9A45C" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>

        <div className="card bg-white">
          <h2 className="font-semibold text-ink">توزيع أنواع الأحداث</h2>
          <div className="mt-4 h-72">
            {data && pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={90} label>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted">لا توجد بيانات كافية بعد</div>
            )}
          </div>
        </div>
      </div>

      <div className="card mt-6 bg-white">
        <h2 className="font-semibold text-ink">أكثر الصفحات نشاطًا</h2>
        <ul className="mt-4 divide-y divide-line">
          {data?.topPages.map((p) => (
            <li key={p.path} className="flex items-center justify-between py-2.5 text-sm">
              <span className="text-ink">{p.path}</span>
              <span className="text-muted">{p.count}</span>
            </li>
          ))}
          {data && data.topPages.length === 0 && <li className="py-4 text-sm text-muted">لا توجد بيانات كافية بعد.</li>}
        </ul>
      </div>

      <div className="mt-6 rounded-sm border border-line bg-white p-4 text-xs text-muted">
        لعرض إجمالي الزوار ومصادر الزيارات (Google، مباشر، اجتماعي، أجهزة الجوال/سطح المكتب) بدقة، اربط الموقع
        بحساب Google Analytics 4 عبر متغير البيئة <code dir="ltr">NEXT_PUBLIC_GA_ID</code>، وبـ Google Search
        Console للتحقق من الأداء في نتائج البحث.
      </div>
    </AdminShell>
  )
}
