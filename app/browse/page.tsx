'use client'
// app/browse/page.tsx
// Browse screen — search and filter real items from Supabase

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import BottomNav from '@/components/BottomNav'
import ItemCard from '@/components/ItemCard'
import { Item, ItemCategory } from '@/types'

const CATEGORIES: ItemCategory[] = [
  'Electronics', 'Clothing', 'Documents', 'Accessories', 'Keys', 'Bag / Backpack', 'Other'
]

export default function BrowsePage() {
  const [items, setItems]       = useState<Item[]>([])
  const [loading, setLoading]   = useState(true)
  const [query, setQuery]       = useState('')
  const [filter, setFilter]     = useState<ItemCategory | 'all'>('all')

  const supabase = createClient()

  const fetchItems = useCallback(async () => {
    setLoading(true)

    let q = supabase
      .from('items')
      .select('*, poster:profiles(full_name, email)')
      .order('created_at', { ascending: false })

    if (filter !== 'all') {
      q = q.eq('category', filter)
    }

    if (query.trim()) {
      q = q.or(`name.ilike.%${query}%,location.ilike.%${query}%`)
    }

    const { data } = await q
    setItems(data ?? [])
    setLoading(false)
  }, [filter, query, supabase])

  // Fetch whenever filter or query changes
  useEffect(() => {
    const timer = setTimeout(fetchItems, 300) // debounce typing
    return () => clearTimeout(timer)
  }, [fetchItems])

  return (
    <div className="min-h-screen bg-bg">

      {/* Topbar */}
      <header className="sticky top-0 z-50 bg-bg/90 backdrop-blur-md border-b border-border px-6 h-14 flex items-center justify-between">
        <span className="font-syne font-extrabold text-lg tracking-tight">
          FindIt<span className="text-blue-light">@</span><span className="text-white">BAC</span>
        </span>
      </header>

      <main className="max-w-lg mx-auto px-6 pb-28 pt-6 animate-fade-up">
        <h1 className="font-syne font-extrabold text-2xl tracking-tight mb-1 pt-2">Browse Items</h1>
        <p className="text-sm text-muted mb-5">All found items posted at BAC</p>

        {/* Search bar */}
        <div className="relative mb-4">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted text-base pointer-events-none"><img width="20" height="20" src="https://img.icons8.com/pastel-glyph/128/FFFFFF/search--v2.png" alt="search--v2"/></span>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by item, location..."
            className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-3 text-sm text-text-main outline-none focus:border-blue transition-colors placeholder:text-muted"
          />
        </div>

        {/* Filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-none">
          {(['all', ...CATEGORIES] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-syne font-semibold border transition-all
                ${filter === cat
                  ? 'bg-blue border-blue text-white'
                  : 'bg-card border-border text-muted hover:border-border2'
                }`}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          ))}
        </div>

        {/* Results count */}
        <p className="text-xs font-syne text-muted uppercase tracking-wider mb-4">
          {loading ? 'Searching...' : `${items.length} item${items.length !== 1 ? 's' : ''} found`}
        </p>

        {/* Items */}
        {loading ? (
          // Skeleton loaders
          <div className="flex flex-col gap-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-card border border-border rounded-xl p-4 flex gap-3 animate-pulse">
                <div className="w-14 h-14 rounded-lg bg-card2 flex-shrink-0" />
                <div className="flex-1">
                  <div className="h-4 bg-card2 rounded w-2/3 mb-2" />
                  <div className="h-3 bg-card2 rounded w-1/2 mb-3" />
                  <div className="h-3 bg-card2 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length > 0 ? (
          <div className="flex flex-col gap-2">
            {items.map(item => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted">
            <p className="text-3xl mb-3 opacity-40">🔎</p>
            <p className="font-syne font-bold text-sm text-muted2 mb-1">No items found</p>
            <p className="text-xs">Try a different search or filter.</p>
          </div>
        )}

      </main>

      <BottomNav active="browse" />
    </div>
  )
}
