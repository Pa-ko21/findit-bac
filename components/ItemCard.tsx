'use client'
// components/ItemCard.tsx
// Reusable card shown on Home and Browse screens

import Link from 'next/link'
import { Item } from '@/types'

const CATEGORY_ICONS: Record<string, string> = {
  Electronics:      '📱',
  Clothing:         '👕',
  Documents:        '🪪',
  Accessories:      '⌚',
  Keys:             '🔑',
  'Bag / Backpack': '🎒',
  Other:            '📦',
}

export default function ItemCard({ item }: { item: Item }) {
  const icon = CATEGORY_ICONS[item.category] ?? '📦'

  const statusBadge = {
    open:     { label: 'Open',        style: 'bg-green/10 text-green border-green/30' },
    claimed:  { label: 'Claimed',     style: 'bg-red/10 text-red border-red/30' },
    returned: { label: 'Returned ✓',  style: 'bg-card2 text-muted border-border' },
  }[item.status] ?? { label: item.status, style: '' }

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins  = Math.floor(diff / 60000)
    const hours = Math.floor(mins / 60)
    const days  = Math.floor(hours / 24)
    if (days > 0)  return `${days}d ago`
    if (hours > 0) return `${hours}h ago`
    return `${mins}m ago`
  }

  return (
    <Link href={`/item/${item.id}`}>
      <div className="bg-card border border-border hover:border-border2 rounded-xl p-4 flex gap-3 items-start cursor-pointer transition-all hover:translate-x-0.5">

        {/* Thumbnail */}
        <div className="w-14 h-14 rounded-lg bg-card2 flex-shrink-0 flex items-center justify-center text-2xl overflow-hidden">
          {item.photo_url ? (
            <img src={item.photo_url} alt={item.name} className="w-full h-full object-cover" />
          ) : (
            <span>{icon}</span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="font-syne font-bold text-sm text-white truncate mb-1">{item.name}</p>
          <p className="text-xs text-muted mb-2">📍 {item.location}</p>
          <div className="flex gap-1.5 items-center flex-wrap">
            <span className={`text-[10px] px-2 py-0.5 rounded-full border font-syne font-bold uppercase tracking-wider ${statusBadge.style}`}>
              {statusBadge.label}
            </span>
            <span className="text-[10px] text-muted2">{timeAgo(item.created_at)}</span>
          </div>
        </div>

      </div>
    </Link>
  )
}
