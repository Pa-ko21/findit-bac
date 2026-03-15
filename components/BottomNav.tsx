'use client'
// components/BottomNav.tsx

import Link from 'next/link'

type Tab = 'home' | 'browse' | 'post' | 'messages' | 'profile'

const NAV_ITEMS: { tab: Tab; href: string; label: string; icon: React.ReactNode }[] = [
  {
    tab: 'home', href: '/', label: 'Home',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
  },
  {
    tab: 'browse', href: '/browse', label: 'Browse',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
  },
  {
    tab: 'post', href: '/post', label: 'Post',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
  },
  {
    tab: 'messages', href: '/messages', label: 'Messages',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
  },
  {
    tab: 'profile', href: '/profile', label: 'Profile',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
  },
]

export default function BottomNav({ active }: { active: Tab }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-bg/95 backdrop-blur-xl border-t border-border flex">
      {NAV_ITEMS.map(({ tab, href, label, icon }) => (
        <Link key={tab} href={href} className="flex-1">
          <div className={`flex flex-col items-center gap-0.5 py-2 transition-colors
            ${active === tab ? 'text-blue-light' : 'text-muted hover:text-muted2'}`}
          >
            {icon}
            <span className="text-[10px] font-syne font-semibold uppercase tracking-wider">{label}</span>
            <span className={`w-1 h-1 rounded-full bg-blue transition-opacity ${active === tab ? 'opacity-100' : 'opacity-0'}`} />
          </div>
        </Link>
      ))}
    </nav>
  )
}
