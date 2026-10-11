'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Loader2, RotateCcw, AlertTriangle } from 'lucide-react'
import { whatsappLink } from '@/lib/constants'

type MessageLink = { label: string; href: string; external?: boolean }
type Message = { role: 'user' | 'assistant'; content: string; links?: MessageLink[] }

const QUICK_ACTIONS = [
  'التعرف على الخدمات القانونية',
  'معرفة كيفية حجز استشارة',
  'معرفة عنوان المكتب ومواعيد العمل',
]

const WELCOME: Message = {
  role: 'assistant',
  content:
    'أهلًا بك في مكتب المحامي عادل فتح الله سليم. كيف يمكننا مساعدتك؟ يمكنني توجيهك إلى الخدمات القانونية أو حجز استشارة أو معلومات التواصل والعنوان. لا يقدم هذا المساعد استشارات قانونية مخصصة.',
}

export function ChatWidget() {
  const [sessionId, setSessionId] = useState<string | undefined>(undefined)
  const [messages, setMessages] = useState<Message[]>([WELCOME])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading])

  async function sendMessage(text: string) {
    if (!text || loading) return

    const nextMessages = [...messages, { role: 'user' as const, content: text }]
    setMessages(nextMessages)
    setInput('')
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: text }),
      })

      if (res.status === 429) {
        throw new Error('تم تجاوز الحد المسموح من الرسائل. يرجى المحاولة بعد قليل.')
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || 'تعذر الحصول على رد من المساعد.')
      }

      const data = await res.json()
      setSessionId(data.sessionId)
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply, links: data.links }])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ غير متوقع.')
    } finally {
      setLoading(false)
    }
  }

  function submitForm(e: React.FormEvent) {
    e.preventDefault()
    void sendMessage(input.trim())
  }

  function resetConversation() {
    setMessages([WELCOME])
    setSessionId(undefined)
    setError('')
  }

  return (
    <div className="flex h-[min(600px,75vh)] min-h-[420px] flex-col overflow-hidden rounded border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line bg-background px-5 py-3">
        <p className="text-sm font-medium text-ink">مساعد الحجز والتواصل</p>
        <button type="button" onClick={resetConversation} className="flex items-center gap-1.5 text-xs text-muted hover:text-goldDark">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> إعادة تعيين المحادثة
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-start' : 'justify-end'}`}>
            <div
              className={`max-w-[85%] whitespace-pre-line rounded-sm px-4 py-2.5 text-sm leading-relaxed ${
                m.role === 'user' ? 'bg-background text-ink' : 'bg-primary text-white'
              }`}
            >
              {m.content}
              {m.links && m.links.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {m.links.map((link) => (
                    <a
                      key={`${link.href}-${link.label}`}
                      href={link.href}
                      target={link.external ? '_blank' : undefined}
                      rel={link.external ? 'noopener noreferrer' : undefined}
                      className="inline-flex min-h-10 w-full items-center justify-center rounded-sm border border-white/70 px-3 py-2 text-center text-xs font-medium text-white transition-colors hover:bg-white hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-end">
            <div className="flex items-center gap-2 rounded-sm bg-primary px-4 py-2.5 text-white">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span className="text-sm">جاري الكتابة...</span>
            </div>
          </div>
        )}
        {!loading && messages.length === 1 && (
          <div className="flex flex-wrap justify-end gap-2">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action}
                type="button"
                onClick={() => void sendMessage(action)}
                className="rounded-sm border border-goldDark px-3 py-2 text-xs text-goldDark transition-colors hover:bg-goldDark hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-goldDark"
              >
                {action}
              </button>
            ))}
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm border border-goldDark px-3 py-2 text-xs text-goldDark transition-colors hover:bg-goldDark hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-goldDark"
            >
              التواصل عبر واتساب
            </a>
          </div>
        )}
      </div>

      {error && (
        <div className="mx-5 mb-2 flex items-center gap-2 rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" /> {error}
        </div>
      )}

      <form onSubmit={submitForm} className="flex items-center gap-2 border-t border-line px-4 py-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="اسأل عن الحجز أو خدماتنا..."
          className="flex-1 rounded-sm border border-line px-4 py-2.5 text-sm focus:border-goldDark focus:outline-none focus:ring-1 focus:ring-goldDark"
          maxLength={1500}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-primary text-white disabled:opacity-50"
          aria-label="إرسال"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  )
}
