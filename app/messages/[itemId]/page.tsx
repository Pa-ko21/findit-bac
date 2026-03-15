'use client'
// app/messages/[itemId]/page.tsx
// Real-time chat — uses Supabase real-time subscriptions

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Message } from '@/types'

export default function ChatPage() {
  const params   = useParams()
  const router   = useRouter()
  const itemId   = params.itemId as string
  const supabase = createClient()

  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput]       = useState('')
  const [userId, setUserId]     = useState<string | null>(null)
  const [itemName, setItemName] = useState('')
  const [loading, setLoading]   = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    async function init() {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      setUserId(user?.id ?? null)

      // Get item name
      const { data: item } = await supabase
        .from('items').select('name').eq('id', itemId).single()
      setItemName(item?.name ?? 'Item')

      // Load existing messages
      const { data: msgs } = await supabase
        .from('messages')
        .select('*, sender:profiles(full_name)')
        .eq('item_id', itemId)
        .order('created_at', { ascending: true })
      setMessages(msgs ?? [])
      setLoading(false)
    }

    init()

    // Subscribe to new messages in real-time
    const channel = supabase
      .channel(`chat:${itemId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `item_id=eq.${itemId}`,
      }, (payload) => {
        setMessages(prev => [...prev, payload.new as Message])
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [itemId, supabase])

  // Scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage() {
    if (!input.trim() || !userId) return

    const content = input.trim()
    setInput('')

    await supabase.from('messages').insert({
      item_id:   itemId,
      sender_id: userId,
      content,
    })
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col">

      {/* Topbar */}
      <header className="sticky top-0 z-50 bg-bg/90 backdrop-blur-md border-b border-border px-4 h-14 flex items-center gap-3">
        <button onClick={() => router.back()} className="text-muted hover:text-text-main transition-colors p-1">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <div>
          <p className="font-syne font-bold text-sm text-white leading-tight">{itemName}</p>
          <p className="text-xs text-green flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green inline-block" />
            Online
          </p>
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto px-4 py-4 max-w-lg mx-auto w-full pb-24">
        {loading ? (
          <div className="text-center text-muted text-sm py-8">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="text-center text-muted text-sm py-8">
            No messages yet. Say hello!
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {messages.map((msg) => {
              const isMine = msg.sender_id === userId
              return (
                <div key={msg.id} className={`flex flex-col gap-1 max-w-[80%] ${isMine ? 'self-end items-end' : 'self-start items-start'}`}>
                  <div className={`px-3.5 py-2.5 rounded-xl text-sm leading-relaxed
                    ${isMine
                      ? 'bg-blue text-white rounded-br-sm'
                      : 'bg-card border border-border text-text-main rounded-bl-sm'
                    }`}
                  >
                    {msg.content}
                  </div>
                  <span className="text-[10px] text-muted2">
                    {new Date(msg.created_at).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </main>

      {/* Input */}
      <div className="fixed bottom-0 left-0 right-0 bg-bg border-t border-border px-4 py-3">
        <div className="max-w-lg mx-auto flex gap-2 items-center">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') sendMessage() }}
            placeholder="Type a message..."
            className="flex-1 bg-card border border-border rounded-xl px-4 py-2.5 text-sm text-text-main outline-none focus:border-blue transition-colors placeholder:text-muted"
          />
          <button
            onClick={sendMessage}
            className="w-10 h-10 rounded-xl bg-blue hover:bg-blue-light text-white flex items-center justify-center transition-colors flex-shrink-0"
          >
            ➤
          </button>
        </div>
      </div>

    </div>
  )
}
