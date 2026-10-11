'use client'

import { useEffect } from 'react'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // In production, wire this into a real logging service instead of console.
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 px-6 text-center">
      <h1 className="heading-md">حدث خطأ غير متوقع</h1>
      <p className="body-muted max-w-md">نعتذر عن هذا الخلل. يمكنك المحاولة مرة أخرى أو العودة إلى الصفحة الرئيسية.</p>
      <div className="flex gap-3">
        <button onClick={reset} className="btn-primary">إعادة المحاولة</button>
        <a href="/" className="btn-gold">الصفحة الرئيسية</a>
      </div>
    </div>
  )
}
