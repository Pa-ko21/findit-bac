// app/auth/callback/route.ts
// Handles the magic link redirect after email login

import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code  = searchParams.get('code')
  const next  = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error && data.user) {
      // Create or update profile on first login
      await supabase
        .from('profiles')
        .upsert({
          id:          data.user.id,
          email:       data.user.email,
          full_name:   data.user.user_metadata?.full_name ?? data.user.email?.split('@')[0] ?? 'BAC Student',
          institution: 'BAC',
          updated_at:  new Date().toISOString(),
        }, { onConflict: 'id' })

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // Auth failed — redirect to login with error
  return NextResponse.redirect(`${origin}/auth/login?error=auth_failed`)
}
