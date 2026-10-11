import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { whatsappLink } from '@/lib/constants'

export function FinalCTA() {
  return (
    <section className="bg-white">
      <div className="container-content">
        <div className="section-py flex flex-col items-center gap-6 border-t border-line text-center">
          <h2 className="heading-lg max-w-xl">هل تحتاج إلى استشارة قانونية؟</h2>
          <p className="body-muted max-w-md">فريقنا جاهز لمساعدتك على فهم موقفك القانوني واتخاذ الخطوة التالية بثقة.</p>
          <div className="mt-2 flex flex-wrap justify-center gap-4">
            <Link href="/consultation" className="btn-primary">احجز استشارة</Link>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn-gold">
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> تواصل معنا
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
