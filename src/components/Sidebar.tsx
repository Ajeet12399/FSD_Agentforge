'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useUser, UserButton, useClerk } from '@clerk/nextjs'
import {
  Bot, LayoutDashboard, Plus, MessageSquare, Settings,
  LogOut, ChevronRight,
} from 'lucide-react'

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/agents', label: 'My Agents', icon: Bot },
  { href: '/agents/new', label: 'New Agent', icon: Plus },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { user, isLoaded } = useUser()
  const { signOut } = useClerk()

  return (
    <aside style={{
      position: 'fixed', left: 0, top: 0, bottom: 0, width: '240px',
      background: 'var(--surface)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', zIndex: 100,
    }}>

      {/* Logo */}
      <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        <div style={{ background: 'var(--accent)', padding: '6px', flexShrink: 0 }}>
          <Bot size={16} color="#000" strokeWidth={2.5} />
        </div>
        <span style={{ fontWeight: 800, fontSize: '0.95rem', letterSpacing: '-0.01em' }}>AGENTFORGE</span>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '1rem 0', overflowY: 'auto' }}>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link key={href} href={href} style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.65rem 1.5rem', margin: '1px 0',
                background: active ? 'var(--accent-dim)' : 'transparent',
                borderLeft: active ? '2px solid var(--accent)' : '2px solid transparent',
                color: active ? 'var(--accent)' : 'var(--text2)',
                cursor: 'pointer', transition: 'all 0.15s',
                fontSize: '0.875rem', fontWeight: active ? 700 : 500,
              }}
                onMouseOver={e => { if (!active) (e.currentTarget as HTMLElement).style.color = 'var(--text)' }}
                onMouseOut={e => { if (!active) (e.currentTarget as HTMLElement).style.color = 'var(--text2)' }}>
                <Icon size={16} />
                {label}
                {active && <ChevronRight size={12} style={{ marginLeft: 'auto' }} />}
              </div>
            </Link>
          )
        })}
      </nav>

      {/* User Profile */}
      <div style={{ borderTop: '1px solid var(--border)', padding: '1rem 1.5rem' }}>
        {isLoaded && user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {/* Clerk UserButton — handles profile + sign out */}
            <UserButton
              appearance={{
                elements: {
                  avatarBox: { width: 34, height: 34 },
                  userButtonPopoverCard: {
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: '0px',
                  },
                  userButtonPopoverActionButton: { color: 'var(--text2)' },
                  userButtonPopoverActionButton__signOut: { color: '#ff6666' },
                },
              }}
              afterSignOutUrl="/login"
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.firstName ?? user.username ?? 'User'}
              </div>
              <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--text3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.primaryEmailAddress?.emailAddress}
              </div>
            </div>
            {/* Quick sign-out button */}
            <button
              onClick={() => signOut({ redirectUrl: '/login' })}
              title="Sign out"
              style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', flexShrink: 0, transition: 'color 0.15s' }}
              onMouseOver={e => (e.currentTarget as HTMLElement).style.color = '#ff6666'}
              onMouseOut={e => (e.currentTarget as HTMLElement).style.color = 'var(--text3)'}>
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: 34, height: 34, background: 'var(--border)', borderRadius: '50%' }} />
            <div style={{ flex: 1 }}>
              <div style={{ width: 80, height: 10, background: 'var(--border)', borderRadius: 2, marginBottom: 6 }} />
              <div style={{ width: 110, height: 8, background: 'var(--border2)', borderRadius: 2 }} />
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
