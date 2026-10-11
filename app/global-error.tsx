'use client'

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background px-6 text-center font-sans">
        <h1 className="text-2xl font-semibold text-ink">حدث خطأ غير متوقع في الموقع</h1>
        <p className="max-w-md text-muted">يرجى إعادة تحميل الصفحة، أو المحاولة لاحقًا.</p>
        <button onClick={reset} className="rounded bg-[#0B1628] px-6 py-3 text-sm font-medium text-white">
          إعادة المحاولة
        </button>
      </body>
    </html>
  )
}
