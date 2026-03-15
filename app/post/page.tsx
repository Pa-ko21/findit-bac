'use client'
// app/post/page.tsx
// Post Found Item — saves to Supabase database + uploads photo to Supabase Storage

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import BottomNav from '@/components/BottomNav'
import { ItemCategory, CampusLocation } from '@/types'

const CATEGORIES: ItemCategory[] = [
  'Electronics', 'Clothing', 'Documents', 'Accessories', 'Keys', 'Bag / Backpack', 'Other'
]

const LOCATIONS: CampusLocation[] = [
  'Library', 'Cafeteria', 'Main Building - Block A', 'Main Building - Block B',
  'Parking Lot', 'Sports Grounds', 'Computer Lab', 'Lecture Hall 1', 'Lecture Hall 2',
  'Common Room', 'Other'
]

export default function PostPage() {
  const router = useRouter()
  const supabase = createClient()

  const [photo, setPhoto]       = useState<File | null>(null)
  const [preview, setPreview]   = useState<string | null>(null)
  const [category, setCategory] = useState<ItemCategory | ''>('')
  const [name, setName]         = useState('')
  const [location, setLocation] = useState<CampusLocation | ''>('')
  const [desc, setDesc]         = useState('')
  const [verifyQ, setVerifyQ]   = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name || !category || !location) {
      setError('Please fill in category, name and location.')
      return
    }

    setLoading(true)
    setError('')

    try {
      // 1. Get current user
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not logged in')

      // 2. Upload photo to Supabase Storage (if provided)
      let photoUrl: string | null = null
      if (photo) {
        const ext      = photo.name.split('.').pop()
        const fileName = `${user.id}/${Date.now()}.${ext}`

        const { error: uploadError } = await supabase.storage
          .from('item-photos')
          .upload(fileName, photo)

        if (uploadError) throw uploadError

        const { data: urlData } = supabase.storage
          .from('item-photos')
          .getPublicUrl(fileName)

        photoUrl = urlData.publicUrl
      }

      // 3. Insert item into database
      const { error: insertError } = await supabase
        .from('items')
        .insert({
          name,
          category,
          location,
          description: desc || null,
          photo_url: photoUrl,
          status: 'open',
          verify_question: verifyQ || 'Describe the item in detail.',
          poster_id: user.id,
        })

      if (insertError) throw insertError

      // 4. Success — go to browse
      router.push('/browse')
      router.refresh()

    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg">

      {/* Topbar */}
      <header className="sticky top-0 z-50 bg-bg/90 backdrop-blur-md border-b border-border px-6 h-14 flex items-center">
        <span className="font-syne font-extrabold text-lg tracking-tight">
          FindIt<span className="text-blue-light">@</span><span className="text-white">BAC</span>
        </span>
      </header>

      <main className="max-w-lg mx-auto px-6 pb-28 pt-6 animate-fade-up">
        <h1 className="font-syne font-extrabold text-2xl tracking-tight mb-1 pt-2">Post Found Item</h1>
        <p className="text-sm text-muted mb-6">Takes less than 60 seconds. Help someone get their stuff back.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">

          {/* Photo Upload */}
          <div>
            <label className="block text-xs font-syne font-bold uppercase tracking-widest text-muted mb-2">
              Photo (recommended)
            </label>
            {preview ? (
              <div className="relative">
                <img src={preview} alt="Preview" className="w-full rounded-xl max-h-52 object-cover" />
                <button
                  type="button"
                  onClick={() => { setPhoto(null); setPreview(null) }}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-white text-sm flex items-center justify-center"
                >
                  ✕
                </button>
              </div>
            ) : (
              <label className="bg-card border-2 border-dashed border-border2 hover:border-blue rounded-xl p-8 flex flex-col items-center gap-2 cursor-pointer transition-colors">
                <span className="text-3xl opacity-50">📷</span>
                <span className="text-blue-light font-syne font-bold text-sm">Tap to upload photo</span>
                <span className="text-xs text-muted text-center">A clear photo helps the owner identify it</span>
                <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
              </label>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-syne font-bold uppercase tracking-widest text-muted mb-2">
              Item Category *
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value as ItemCategory)}
              required
              className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-text-main outline-none focus:border-blue transition-colors appearance-none cursor-pointer"
            >
              <option value="">Select category...</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Name */}
          <div>
            <label className="block text-xs font-syne font-bold uppercase tracking-widest text-muted mb-2">
              Item Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Black iPhone 14, Blue Hoodie..."
              required
              className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-text-main outline-none focus:border-blue transition-colors placeholder:text-muted"
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-xs font-syne font-bold uppercase tracking-widest text-muted mb-2">
              Where did you find it? *
            </label>
            <select
              value={location}
              onChange={e => setLocation(e.target.value as CampusLocation)}
              required
              className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-text-main outline-none focus:border-blue transition-colors appearance-none cursor-pointer"
            >
              <option value="">Select location...</option>
              {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-syne font-bold uppercase tracking-widest text-muted mb-2">
              Description (optional)
            </label>
            <textarea
              value={desc}
              onChange={e => setDesc(e.target.value)}
              placeholder="Any extra details that help identify it..."
              rows={3}
              className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-text-main outline-none focus:border-blue transition-colors placeholder:text-muted resize-none"
            />
          </div>

          {/* Verification question */}
          <div>
            <label className="block text-xs font-syne font-bold uppercase tracking-widest text-muted mb-2">
              Verification Question
            </label>
            <input
              type="text"
              value={verifyQ}
              onChange={e => setVerifyQ(e.target.value)}
              placeholder="e.g. What sticker is on the back?"
              className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-text-main outline-none focus:border-blue transition-colors placeholder:text-muted"
            />
            <p className="text-xs text-muted mt-1.5">
              Only the real owner should know the answer.
            </p>
          </div>

          {error && (
            <div className="bg-red/10 border border-red/30 rounded-xl px-4 py-3 text-xs text-red">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue hover:bg-blue-light text-white font-syne font-bold rounded-xl py-3.5 text-sm tracking-wide transition-all hover:shadow-[0_4px_20px_#2563ff30] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? 'Posting...' : 'Post Found Item →'}
          </button>

        </form>
      </main>

      <BottomNav active="post" />
    </div>
  )
}
