// app/page.tsx
// Home screen — Server Component
// Fetches real items from Supabase on the server

import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import BottomNav from '@/components/BottomNav'
import ItemCard from '@/components/ItemCard'
import { Item } from '@/types'

export default async function HomePage() {
  const supabase = createClient()

  // Get logged-in user
  const { data: { user } } = await supabase.auth.getUser()

  // Fetch 6 most recent open items
  const { data: items } = await supabase
    .from('items')
    .select('*, poster:profiles(full_name, email)')
    .eq('status', 'open')
    .order('created_at', { ascending: false })
    .limit(6)

  // Fetch stats
  const { count: totalFound }    = await supabase.from('items').select('*', { count: 'exact', head: true })
  const { count: totalReturned } = await supabase.from('items').select('*', { count: 'exact', head: true }).eq('status', 'returned')

  const recoveryRate = totalFound && totalReturned
    ? Math.round((totalReturned / totalFound) * 100)
    : 0

  return (
    <div className="min-h-screen bg-bg">

      {/* ── TOPBAR ── */}
      <header className="sticky top-0 z-50 bg-bg/90 backdrop-blur-md border-b border-border px-6 h-14 flex items-center justify-between">
        <span className="font-syne font-extrabold text-lg tracking-tight">
          FindIt<span className="text-blue-light">@</span><span className="text-white">BAC</span>
        </span>
        <div className="flex items-center gap-2">
          <button className="w-9 h-9 rounded-lg border border-border text-muted flex items-center justify-center hover:border-blue hover:text-blue-light transition-colors">
            <img width="24" height="24" src="https://img.icons8.com/material-rounded/24/FFFFFF/alarm.png" alt="alarm"/>
          </button>
          <Link href="/profile">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue to-purple-600 flex items-center justify-center text-xs font-bold text-white font-syne">
              {user?.email?.[0].toUpperCase() ?? 'U'}
            </div>
          </Link>
        </div>
      </header>

      {/* ── CONTENT ── */}
      <main className="max-w-lg mx-auto px-6 pb-28 pt-6 animate-fade-up">

        {/* Hero */}
        <div className="mb-6">
          <p className="text-xs font-syne font-bold tracking-widest text-blue-light uppercase mb-2">
            BAC Lost &amp; Found
          </p>
          <h1 className="font-syne font-extrabold text-3xl tracking-tight leading-tight mb-3">
            Find what <br />
            <span className="gradient-text">matters to you</span>
          </h1>
          <p className="text-sm text-muted leading-relaxed">
            Someone on campus may have already found your item. Check before you give up.
          </p>
        </div>

        {/* Notification banner */}
        <div className="bg-gradient-to-r from-[#0f1a3a] to-[#0a1228] border border-[#1e3a7a] rounded-xl p-4 mb-6 flex gap-3">
          <span className="text-xl flex-shrink-0"><img width="22" height="22" src="https://img.icons8.com/external-isometric-vectorslab/68/FFFFFF/external-Megaphone-network-and-hosting-cloud-isometric-vectorslab-2.png" alt="external-Megaphone-network-and-hosting-cloud-isometric-vectorslab-2"/></span>
          <div>
            <p className="text-sm font-syne font-bold text-blue-light mb-0.5">
              {items?.length ?? 0} items posted recently
            </p>
            <p className="text-xs text-muted leading-relaxed">
              Check the board — someone may have found your belongings.
            </p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Link href="/post">
            <div className="bg-gradient-to-br from-[#0f1a3a] to-[#0d1530] border border-[#1e3a7a] hover:border-blue rounded-xl p-4 flex flex-col gap-2 cursor-pointer transition-all hover:shadow-[0_0_20px_#2563ff30]">
              <span className="text-2xl"><img width="22" height="22" src="https://img.icons8.com/ios-filled/50/FFFFFF/picking-money.png" alt="picking-money"/></span>
              <p className="font-syne font-bold text-sm text-white">I Found Something</p>
              <p className="text-xs text-muted">Post a found item</p>
            </div>
          </Link>
          <Link href="/browse">
            <div className="bg-card border border-border hover:border-border2 rounded-xl p-4 flex flex-col gap-2 cursor-pointer transition-all">
              <span className="text-2xl"><img width="24" height="24" src="https://img.icons8.com/ios-filled/50/FFFFFF/loss.png" alt="loss"/></span>
              <p className="font-syne font-bold text-sm text-white">I Lost Something</p>
              <p className="text-xs text-muted">Search the board</p>
            </div>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { num: totalFound ?? 0,    label: 'Items Found' },
            { num: totalReturned ?? 0, label: 'Returned' },
            { num: `${recoveryRate}%`, label: 'Recovery' },
          ].map((s) => (
            <div key={s.label} className="bg-card border border-border rounded-xl p-3 text-center">
              <p className="font-syne font-extrabold text-2xl text-blue-light tracking-tight">{s.num}</p>
              <p className="text-[10px] text-muted uppercase tracking-wider mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Recent Items */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-syne font-bold text-sm">Recent Finds</h2>
          <Link href="/browse" className="text-xs text-blue-light font-syne font-semibold">
            See all →
          </Link>
        </div>

        {items && items.length > 0 ? (
          <div className="flex flex-col gap-2">
            {items.map((item: Item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted">
            <p className="text-3xl mb-3 opacity-40">📭</p>
            <p className="font-syne font-bold text-sm text-muted2 mb-1">No items yet</p>
            <p className="text-xs">Be the first to post a found item.</p>
          </div>
        )}

      </main>

      <BottomNav active="home" />
    </div>
  )
}
