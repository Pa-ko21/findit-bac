'use client'
// components/ClaimButton.tsx
// Handles the claim modal + API call — must be a client component

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Item } from '@/types'

interface Props {
  item: Item
  existingClaim: { id: string; status: string } | null
  userId: string | null
}

export default function ClaimButton({ item, existingClaim, userId }: Props) {
  const [open, setOpen]     = useState(false)
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')
  const router = useRouter()
  const supabase = createClient()

  if (item.status !== 'open') {
    return (
      <button disabled className="w-full bg-card border border-border text-muted font-syne font-semibold rounded-xl py-3.5 text-sm opacity-50 cursor-not-allowed">
        {item.status === 'claimed' ? 'Already Claimed' : 'Item Returned ✓'}
      </button>
    )
  }

  if (existingClaim) {
    const pendingStyle  = 'bg-[#0a1a3a] border-blue text-blue-light'
    const approvedStyle = 'bg-green/10 border-green/30 text-green'
    const style = existingClaim.status === 'approved' ? approvedStyle : pendingStyle

    return (
      <div className={`w-full border rounded-xl px-4 py-3 text-center text-sm font-syne font-semibold ${style}`}>
        {existingClaim.status === 'approved'
          ? '✅ Claim Approved — check Messages'
          : '⏳ Claim Pending — waiting for finder'}
      </div>
    )
  }

  async function submitClaim() {
    if (!answer.trim()) { setError('Please enter an answer.'); return }
    if (!userId) { setError('You must be logged in.'); return }

    setLoading(true)
    setError('')

    const { error: claimError } = await supabase
      .from('claims')
      .insert({
        item_id:      item.id,
        claimant_id:  userId,
        answer:       answer.trim(),
        status:       'pending',
      })

    if (claimError) {
      setError(claimError.message)
      setLoading(false)
      return
    }

    setOpen(false)
    router.refresh()
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full bg-blue hover:bg-blue-light text-white font-syne font-bold rounded-xl py-3.5 text-sm tracking-wide transition-all hover:shadow-[0_4px_20px_#2563ff30]"
      >
        This is mine — Claim it
      </button>

      {/* Claim Modal */}
      {open && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end justify-center"
          onClick={e => { if (e.target === e.currentTarget) setOpen(false) }}
        >
          <div className="bg-surface border border-border rounded-t-3xl p-6 w-full max-w-lg animate-fade-up">
            <div className="w-9 h-1 bg-border2 rounded-full mx-auto mb-5" />
            <h2 className="font-syne font-extrabold text-lg mb-1">Claim this item</h2>
            <p className="text-sm text-muted mb-5 leading-relaxed">
              To protect against false claims, answer the question below.
              Only the real owner would know.
            </p>

            <div className="bg-[#0a1a3a] border border-blue rounded-xl p-4 mb-5">
              <p className="text-xs font-syne font-bold text-blue-light uppercase tracking-wider mb-2">
                🔐 Ownership Verification
              </p>
              <p className="text-sm text-text-main mb-3">{item.verify_question}</p>
              <input
                type="text"
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                placeholder="Type your answer..."
                className="w-full bg-bg border border-border2 rounded-lg px-3 py-2.5 text-sm text-text-main outline-none focus:border-blue transition-colors placeholder:text-muted2"
              />
            </div>

            {error && (
              <p className="text-xs text-red mb-3">{error}</p>
            )}

            <div className="flex flex-col gap-2">
              <button
                onClick={submitClaim}
                disabled={loading}
                className="w-full bg-blue hover:bg-blue-light text-white font-syne font-bold rounded-xl py-3.5 text-sm tracking-wide transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? 'Submitting...' : 'Submit Claim'}
              </button>
              <button
                onClick={() => setOpen(false)}
                className="w-full bg-transparent border border-border text-muted font-syne font-semibold rounded-xl py-3 text-sm hover:border-border2 hover:text-text-main transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
