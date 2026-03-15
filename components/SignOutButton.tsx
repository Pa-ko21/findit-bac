'use client'
// components/SignOutButton.tsx

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function SignOutButton() {
  const router   = useRouter()
  const supabase = createClient()

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  return (
    <button
      onClick={signOut}
      className="w-full bg-transparent border border-red/30 text-red font-syne font-semibold rounded-xl py-3 text-sm hover:bg-red/5 transition-all mt-2"
    >
      Sign Out
    </button>
  )
}
