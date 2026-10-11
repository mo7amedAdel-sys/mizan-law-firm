import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft } from 'lucide-react'
import { SITE } from '@/lib/constants'

export function AboutPreview() {
  return (
    <section id="about" className="section-py bg-white">
      <div className="container-content grid gap-12 lg:grid-cols-2 lg:items-center">
        {/* Neutral office imagery only — no portrait, per firm policy. Temporary
            Unsplash placeholder, same vetted non-portrait photo used in Hero. */}
        <div className="relative aspect-[4/5] w-full max-w-md overflow-hidden rounded bg-background">
          <Image
            src="https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=800&auto=format&fit=crop"
            alt="بيئة العمل في مكتب ميزان للمحاماة"
            fill
            sizes="(max-width: 1024px) 90vw, 420px"
            className="object-cover"
          />
        </div>
        <div>
          <p className="eyebrow">من نحن</p>
          <h2 className="heading-lg mt-3">التزام قانوني قائم على الوضوح والثقة</h2>
          <p className="body-muted mt-5">
            {SITE.name} مكتب قانوني يسعى إلى تقديم خدمات قانونية مهنية وموثوقة، من خلال فهم دقيق لاحتياجات
            عملائنا وتقديم حلول قانونية واضحة ومدروسة.
          </p>
          <p className="body-muted mt-4">
            نؤمن بأن حماية الحقوق مسؤولية، والثقة أساس كل علاقة ناجحة، ونسعى دائمًا إلى التعامل مع كل قضية
            باهتمام وخصوصية والتزام مهني، وفقًا للقانون المصري.
          </p>
          <Link href="/about" className="btn-ghost mt-6 px-0 hover:px-0">
            تعرف علينا أكثر
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
