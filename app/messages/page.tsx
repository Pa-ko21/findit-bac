// app/messages/page.tsx
// Messages list — shows all conversations the current user is part of

import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import BottomNav from '@/components/BottomNav'

export default async function MessagesPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Get all approved claims where current user is either the poster or claimant
  const { data: claims } = await supabase
    .from('claims')
    .select('*, item:items(id, name, category, photo_url, poster_id), claimant:profiles!claimant_id(full_name)')
    .eq('status', 'approved')
    .or(`claimant_id.eq.${user?.id},item.poster_id.eq.${user?.id}`)
    .order('created_at', { ascending: false })

  // Get latest message for each conversation
  const conversations = await Promise.all(
    (claims ?? []).map(async (claim) => {
      const { data: lastMsg } = await supabase
        .from('messages')
        .select('content, created_at')
        .eq('item_id', claim.item.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      return { claim, lastMsg }
    })
  )

  const CATEGORY_ICONS: Record<string, string> = {
    Electronics: '📱', Clothing: '👕', Documents: '🪪',
    Accessories: '⌚', Keys: '🔑', 'Bag / Backpack': '🎒', Other: '📦',
  }

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-50 bg-bg/90 backdrop-blur-md border-b border-border px-6 h-14 flex items-center">
        <span className="font-syne font-extrabold text-lg tracking-tight">
          FindIt<span className="text-blue-light">@</span><span className="text-white">BAC</span>
        </span>
      </header>

      <main className="max-w-lg mx-auto px-6 pb-28 pt-6 animate-fade-up">
        <h1 className="font-syne font-extrabold text-2xl tracking-tight mb-1 pt-2">Messages</h1>
        <p className="text-sm text-muted mb-5">Private chats about found items</p>

        {conversations.length === 0 ? (
          <div className="text-center py-16 text-muted">
            <p className="text-4xl mb-3 opacity-40">💬</p>
            <p className="font-syne font-bold text-sm text-muted2 mb-1">No messages yet</p>
            <p className="text-xs">When you claim an item, your chat will appear here.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {conversations.map(({ claim, lastMsg }) => (
              <Link key={claim.id} href={`/messages/${claim.item.id}`}>
                <div className="bg-card border border-border hover:border-border2 rounded-xl p-4 flex gap-3 items-start cursor-pointer transition-all">
                  <div className="w-12 h-12 rounded-lg bg-card2 flex-shrink-0 flex items-center justify-center text-xl overflow-hidden">
                    {claim.item.photo_url
                      ? <img src={claim.item.photo_url} alt="" className="w-full h-full object-cover" />
                      : <span>{CATEGORY_ICONS[claim.item.category] ?? '📦'}</span>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-syne font-bold text-sm text-white truncate mb-0.5">{claim.item.name}</p>
                    <p className="text-xs text-muted truncate">
                      {lastMsg?.content ?? 'Start the conversation...'}
                    </p>
                  </div>
                  {lastMsg && (
                    <span className="text-[10px] text-muted2 flex-shrink-0">
                      {new Date(lastMsg.created_at).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <BottomNav active="messages" />
    </div>
  )
}
