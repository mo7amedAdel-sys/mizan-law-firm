'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, MessageCircle } from 'lucide-react'
import { NAV_LINKS, SITE, whatsappLink } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { trackEvent } from '@/lib/analytics-client'

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full border-b transition-all duration-300',
        scrolled ? 'border-line bg-white/95 backdrop-blur shadow-sm' : 'border-transparent bg-white/70 backdrop-blur-sm'
      )}
    >
      <div className={cn('container-content flex items-center justify-between transition-all duration-300', scrolled ? 'h-16' : 'h-20')}>
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded border border-gold/40 bg-white">
            <Image src="/mizan-logo.jpeg" alt={`${SITE.shortName} — شعار المكتب`} fill sizes="40px" className="object-contain p-1" priority />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-serifAr text-base font-semibold text-primary">{SITE.shortName}</span>
            <span className="text-[11px] tracking-wide text-muted">{SITE.tagline}</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7" aria-label="التنقل الرئيسي">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'text-sm font-medium transition-colors pb-1 border-b-2',
                  active ? 'text-primary border-gold' : 'text-ink/80 border-transparent hover:text-primary hover:border-gold/40'
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('whatsapp_click', pathname)}
            className="inline-flex items-center gap-1.5 rounded-sm border border-line px-3.5 py-2 text-sm text-ink transition-colors hover:border-gold hover:text-goldDark"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            واتساب
          </a>
          <Link href="/consultation" className="btn-primary">
            احجز استشارة
          </Link>
        </div>

        <button
          type="button"
          className="lg:hidden rounded p-2 text-ink"
          aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-line bg-white">
          <nav className="container-content flex flex-col py-4" aria-label="التنقل - جوال">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="py-3 text-base font-medium text-ink border-b border-line last:border-0"
              >
                {link.label}
              </Link>
            ))}
            <div className="flex flex-col gap-3 pt-4">
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', pathname)}
                className="btn-gold"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> تواصل عبر واتساب
              </a>
              <Link href="/consultation" className="btn-primary">
                احجز استشارة
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
