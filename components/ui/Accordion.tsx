'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export type AccordionItem = { id: string; question: string; answer: string }

export function Accordion({ items }: { items: AccordionItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null)

  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => {
        const isOpen = openId === item.id
        return (
          <div key={item.id}>
            <button
              type="button"
              className="flex w-full items-center justify-between gap-4 py-5 text-right"
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${item.id}`}
              onClick={() => setOpenId(isOpen ? null : item.id)}
            >
              <span className="font-medium text-ink">{item.question}</span>
              <ChevronDown
                className={cn('h-5 w-5 shrink-0 text-gold transition-transform duration-200', isOpen && 'rotate-180')}
                aria-hidden="true"
              />
            </button>
            <div
              id={`faq-panel-${item.id}`}
              role="region"
              className={cn('grid overflow-hidden transition-all duration-200', isOpen ? 'grid-rows-[1fr] pb-5' : 'grid-rows-[0fr]')}
            >
              <div className="overflow-hidden">
                <p className="body-muted">{item.answer}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
