import Link from 'next/link'
import { PageHero } from '@/components/layout/PageHero'

export default function NotFound() {
  return (
    <>
      <PageHero eyebrow="٤٠٤" title="الصفحة غير موجودة" description="الصفحة التي تبحث عنها غير متاحة أو تم نقلها." />
      <section className="section-py bg-white">
        <div className="container-content flex flex-col items-center gap-5 text-center">
          <p className="text-muted">تحقق من الرابط أو ارجع إلى الصفحة الرئيسية.</p>
          <Link href="/" className="btn-primary">العودة إلى الرئيسية</Link>
        </div>
      </section>
    </>
  )
}
