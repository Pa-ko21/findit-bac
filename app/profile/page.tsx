// app/profile/page.tsx
// Profile screen — shows user stats, their posts and claims

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import BottomNav from '@/components/BottomNav'
import ItemCard from '@/components/ItemCard'
import SignOutButton from '@/components/SignOutButton'

export default async function ProfilePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // Get profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Get user's posted items
  const { data: posted } = await supabase
    .from('items')
    .select('*, poster:profiles(full_name, email)')
    .eq('poster_id', user.id)
    .order('created_at', { ascending: false })

  // Get user's approved claims
  const { data: claims } = await supabase
    .from('claims')
    .select('*, item:items(*, poster:profiles(full_name, email))')
    .eq('claimant_id', user.id)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })

  const claimedItems = claims?.map(c => c.item) ?? []
  const initials = profile?.full_name
    ?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
    ?? user.email?.[0].toUpperCase()
    ?? 'U'

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-50 bg-bg/90 backdrop-blur-md border-b border-border px-6 h-14 flex items-center">
        <span className="font-syne font-extrabold text-lg tracking-tight">
          FindIt<span className="text-blue-light">@</span><span className="text-white">BAC</span>
        </span>
      </header>

      <main className="max-w-lg mx-auto px-6 pb-28 pt-6 animate-fade-up">

        {/* Profile header */}
        <div className="flex items-center gap-4 pb-5 border-b border-border mb-5">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue to-purple-600 flex items-center justify-center text-xl font-extrabold text-white font-syne flex-shrink-0">
            {initials}
          </div>
          <div>
            <p className="font-syne font-extrabold text-lg tracking-tight">
              {profile?.full_name ?? 'BAC Student'}
            </p>
            <p className="text-xs text-muted">{user.email}</p>
            <span className="mt-1 inline-block text-[10px] px-2 py-0.5 rounded-full bg-green/10 text-green border border-green/30 font-syne font-bold uppercase tracking-wider">
              BAC Student
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { num: posted?.length ?? 0,       label: 'Posted' },
            { num: claimedItems.length,        label: 'Claimed' },
            { num: posted?.filter(i => i.status === 'returned').length ?? 0, label: 'Helped' },
          ].map(s => (
            <div key={s.label} className="bg-card border border-border rounded-xl p-3 text-center">
              <p className="font-syne font-extrabold text-2xl text-blue-light tracking-tight">{s.num}</p>
              <p className="text-[10px] text-muted uppercase tracking-wider mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* My Posts */}
        <h2 className="font-syne font-bold text-sm mb-3">My Posts</h2>
        {posted && posted.length > 0 ? (
          <div className="flex flex-col gap-2 mb-6">
            {posted.map(item => <ItemCard key={item.id} item={item} />)}
          </div>
        ) : (
          <div className="text-center py-8 text-muted mb-6">
            <p className="text-3xl mb-2 opacity-40">📸</p>
            <p className="font-syne font-bold text-xs text-muted2 mb-1">No posts yet</p>
            <Link href="/post" className="text-xs text-blue-light">Post your first found item →</Link>
          </div>
        )}

        {/* My Claims */}
        <h2 className="font-syne font-bold text-sm mb-3">My Claims</h2>
        {claimedItems.length > 0 ? (
          <div className="flex flex-col gap-2 mb-6">
            {claimedItems.map((item: any) => <ItemCard key={item.id} item={item} />)}
          </div>
        ) : (
          <div className="text-center py-8 text-muted mb-6">
            <p className="text-3xl mb-2 opacity-40">🔎</p>
            <p className="font-syne font-bold text-xs text-muted2 mb-1">No claims yet</p>
            <Link href="/browse" className="text-xs text-blue-light">Browse found items →</Link>
          </div>
        )}

        <div className="h-px bg-border my-4" />
        <SignOutButton />
      </main>

      <BottomNav active="profile" />
    </div>
  )
}
