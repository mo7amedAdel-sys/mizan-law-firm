import type { LucideIcon } from 'lucide-react'

export function KPICard({ label, value, icon: Icon }: { label: string; value: string | number; icon: LucideIcon }) {
  return (
    <div className="card bg-white">
      <div className="flex items-center justify-between">
        <span className="flex h-9 w-9 items-center justify-center rounded border border-gold/30 text-gold">
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 text-2xl font-semibold text-ink">{value}</p>
      <p className="mt-1 text-sm text-muted">{label}</p>
    </div>
  )
}
