'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, Inbox, FileText, BarChart3, Settings, LogOut, Scale } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/admin', label: 'نظرة عامة', icon: LayoutDashboard },
  { href: '/admin/leads', label: 'الطلبات والاستشارات', icon: Inbox },
  { href: '/admin/articles', label: 'المقالات', icon: FileText },
  { href: '/admin/analytics', label: 'التحليلات', icon: BarChart3 },
  { href: '/admin/settings', label: 'الإعدادات', icon: Settings },
]

export function AdminShell({ children, title }: { children: React.ReactNode; title: string }) {
  const pathname = usePathname()
  const router = useRouter()

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 border-l border-line bg-primary text-white lg:flex lg:flex-col">
        <div className="flex items-center gap-2.5 border-b border-white/10 px-6 py-5">
          <span className="flex h-9 w-9 items-center justify-center rounded border border-gold/40 text-gold">
            <Scale className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold">لوحة التحكم</span>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-5">
          {NAV.map((item) => {
            const active = pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm transition-colors',
                  active ? 'bg-white/10 text-gold' : 'text-white/70 hover:bg-white/5 hover:text-white'
                )}
              >
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-sm text-white/70 hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-line bg-white px-5 py-4 lg:px-8">
          <h1 className="text-lg font-semibold text-ink">{title}</h1>
          <nav className="flex gap-3 overflow-x-auto lg:hidden" aria-label="التنقل - جوال">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="whitespace-nowrap text-xs text-muted hover:text-goldDark">
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="px-5 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  )
}
