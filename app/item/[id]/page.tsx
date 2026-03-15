// app/item/[id]/page.tsx
// Item detail — Server Component that loads real item data

import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import BottomNav from '@/components/BottomNav'
import ClaimButton from '@/components/ClaimButton'

export default async function ItemPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  // Fetch the item with poster info
  const { data: item } = await supabase
    .from('items')
    .select('*, poster:profiles(full_name, email)')
    .eq('id', params.id)
    .single()

  if (!item) notFound()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()

  // Check if this user already has a claim on this item
  const { data: existingClaim } = await supabase
    .from('claims')
    .select('id, status')
    .eq('item_id', item.id)
    .eq('claimant_id', user?.id ?? '')
    .single()

  const statusStyles = {
    open:     'bg-green/10 text-green border-green/30',
    claimed:  'bg-red/10 text-red border-red/30',
    returned: 'bg-card2 text-muted border-border',
  }

  const statusLabel = {
    open:     'Open',
    claimed:  'Claimed',
    returned: 'Returned ✓',
  }

  const isOwner = user?.id === item.poster_id

  return (
    <div className="min-h-screen bg-bg">

      {/* Topbar */}
      <header className="sticky top-0 z-50 bg-bg/90 backdrop-blur-md border-b border-border px-6 h-14 flex items-center">
        <span className="font-syne font-extrabold text-lg tracking-tight">
          FindIt<span className="text-blue-light">@</span><span className="text-white">BAC</span>
        </span>
      </header>

      <main className="max-w-lg mx-auto px-6 pb-28 pt-6 animate-fade-up">

        {/* Back button */}
        <Link href="/browse" className="flex items-center gap-1.5 text-muted text-xs font-syne font-semibold mb-5 hover:text-text-main transition-colors">
          ← Back to browse
        </Link>

        {/* Photo */}
        <div className="w-full aspect-[4/3] bg-card rounded-2xl flex items-center justify-center text-6xl mb-5 overflow-hidden">
          {item.photo_url ? (
            <img src={item.photo_url} alt={item.name} className="w-full h-full object-cover" />
          ) : (
            <span>🔎</span>
          )}
        </div>

        {/* Title + status */}
        <h1 className="font-syne font-extrabold text-2xl tracking-tight mb-2">{item.name}</h1>
        <div className="flex gap-2 items-center flex-wrap mb-5">
          <span className={`text-xs px-2.5 py-1 rounded-full border font-syne font-bold uppercase tracking-wider ${statusStyles[item.status as keyof typeof statusStyles]}`}>
            {statusLabel[item.status as keyof typeof statusLabel]}
          </span>
          <span className="text-xs px-2.5 py-1 rounded-full border border-border bg-card text-muted font-syne font-bold uppercase tracking-wider">
            {item.category}
          </span>
          <span className="text-xs text-muted2">
            {new Date(item.created_at).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })}
          </span>
        </div>

        {/* Details card */}
        <div className="bg-card border border-border rounded-xl p-4 mb-4">
          <p className="text-xs font-syne font-bold uppercase tracking-wider text-muted mb-3">Item Details</p>
          <div className="flex flex-col gap-2.5 text-sm">
            <div className="flex gap-2">
              <span><img width="20" height="20" src="https://img.icons8.com/material-sharp/24/FFFFFF/marker.png" alt="marker"/></span>
              <span className="text-muted">Found at <strong className="text-text-main font-medium">{item.location}</strong></span>
            </div>
            {item.description && (
              <div className="flex gap-2">
                <span><img width="20" height="20" src="https://img.icons8.com/ios-glyphs/30/FFFFFF/chat.png" alt="chat"/></span>
                <span className="text-muted">{item.description}</span>
              </div>
            )}
            <div className="flex gap-2">
              <span><img width="20" height="20" src="https://img.icons8.com/fluency-systems-filled/48/FFFFFF/user-male-circle.png" alt="user-male-circle"/></span>
              <span className="text-muted">Posted by <strong className="text-text-main font-medium">{item.poster?.full_name ?? 'Anonymous'}</strong></span>
            </div>
          </div>
        </div>

        {/* Verification hint (only if open and not the poster) */}
        {item.status === 'open' && !isOwner && (
          <div className="bg-[#0a1a3a] border border-blue rounded-xl p-4 mb-4">
            <p className="text-xs font-syne font-bold uppercase tracking-wider text-blue-light mb-1.5">
              🔐 To claim, you'll need to answer:
            </p>
            <p className="text-sm text-text-main">"{item.verify_question}"</p>
          </div>
        )}

        {/* Claim button (client component handles the modal + API call) */}
        {!isOwner && (
          <ClaimButton
            item={item}
            existingClaim={existingClaim}
            userId={user?.id ?? null}
          />
        )}

        {isOwner && (
          <div className="bg-card border border-border rounded-xl px-4 py-3 text-center text-sm text-muted">
            This is your posting.
          </div>
        )}

      </main>

      <BottomNav active="browse" />
    </div>
  )
}
