// src/app/(dashboard)/dashboard/page.tsx
'use client'
import Link from 'next/link'
import { Bot, Plus, MessageSquare, FileText, BarChart3, Settings, Zap, ArrowRight, MoreVertical, Upload } from 'lucide-react'

const mockAgents = [
  { id: '1', name: 'Support Agent', desc: 'Handles customer support queries', messages: 1243, files: 8, status: 'active', color: '#00ff88' },
  { id: '2', name: 'Docs Assistant', desc: 'Answers questions about internal docs', messages: 567, files: 12, status: 'active', color: '#00aaff' },
  { id: '3', name: 'Sales Bot', desc: 'Helps prospects with product questions', messages: 89, files: 3, status: 'inactive', color: '#ff8800' },
]

export default function DashboardPage() {
  return (
    <div style={{ marginLeft: '240px', minHeight: '100vh', background: 'var(--bg)' }}>

      {/* Top bar */}
      <div style={{ borderBottom: '1px solid var(--border)', padding: '1rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>Dashboard</h1>
          <p className="mono" style={{ color: 'var(--text3)', fontSize: '0.75rem' }}>Manage your AI agents</p>
        </div>
        <Link href="/agents/new">
          <button className="btn-accent" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={14} strokeWidth={3} /> New Agent
          </button>
        </Link>
      </div>

      <div style={{ padding: '2rem' }}>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1px', background: 'var(--border)', marginBottom: '2rem' }}>
          {[
            { label: 'Total Agents', value: '3', icon: <Bot size={16} />, sub: '3 of 3 used (free)' },
            { label: 'Total Messages', value: '1,899', icon: <MessageSquare size={16} />, sub: 'This month' },
            { label: 'Files Indexed', value: '23', icon: <FileText size={16} />, sub: '128MB used' },
            { label: 'Avg Response', value: '1.4s', icon: <Zap size={16} />, sub: 'Last 7 days' },
          ].map((stat) => (
            <div key={stat.label} className="card" style={{ padding: '1.5rem', background: 'var(--surface)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <span style={{ color: 'var(--text3)' }}>{stat.icon}</span>
              </div>
              <div style={{ fontWeight: 800, fontSize: '1.75rem', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>{stat.value}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text2)', fontWeight: 600 }}>{stat.label}</div>
              <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text3)', marginTop: '0.25rem' }}>{stat.sub}</div>
            </div>
          ))}
        </div>

        {/* Usage bar */}
        <div className="card" style={{ padding: '1.25rem 1.5rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Free plan usage</span>
              <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--accent)' }}>63 / 100 messages</span>
            </div>
            <div style={{ height: '4px', background: 'var(--border2)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: '63%', background: 'var(--accent)', borderRadius: '2px', transition: 'width 0.5s ease' }} />
            </div>
          </div>
          <Link href="/billing">
            <button className="btn-accent" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
              Upgrade to Pro
            </button>
          </Link>
        </div>

        {/* Agents */}
        <div style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontWeight: 700, fontSize: '1rem' }}>Your Agents</h2>
          <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text3)' }}>{mockAgents.length} agents</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1px', background: 'var(--border)' }}>
          {mockAgents.map((agent) => (
            <div key={agent.id} className="card" style={{ padding: '1.5rem', background: 'var(--surface)', cursor: 'pointer', position: 'relative' }}
              onMouseOver={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--border2)'}
              onMouseOut={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: 40, height: 40, background: `${agent.color}15`, border: `1px solid ${agent.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Bot size={18} color={agent.color} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{agent.name}</div>
                    <div className={`badge ${agent.status === 'active' ? 'badge-green' : 'badge-gray'}`}>
                      {agent.status === 'active' ? '● ' : '○ '}{agent.status}
                    </div>
                  </div>
                </div>
                <button style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', padding: '4px' }}>
                  <MoreVertical size={16} />
                </button>
              </div>

              <p style={{ color: 'var(--text2)', fontSize: '0.85rem', marginBottom: '1.25rem', lineHeight: 1.5 }}>{agent.desc}</p>

              <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <MessageSquare size={13} color="var(--text3)" />
                  <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>{agent.messages.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <FileText size={13} color="var(--text3)" />
                  <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>{agent.files} files</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Link href={`/agents/${agent.id}/chat`} style={{ flex: 1 }}>
                  <button className="btn-accent" style={{ width: '100%', padding: '0.6rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                    <MessageSquare size={12} /> Chat
                  </button>
                </Link>
                <Link href={`/agents/${agent.id}`}>
                  <button className="btn-ghost" style={{ padding: '0.6rem 0.875rem', fontSize: '0.75rem' }}>
                    <Settings size={14} />
                  </button>
                </Link>
              </div>
            </div>
          ))}

          {/* Create new card */}
          <Link href="/agents/new">
            <div style={{ padding: '1.5rem', background: 'var(--surface)', border: '1px dashed var(--border)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', cursor: 'pointer', minHeight: '200px', transition: 'all 0.2s' }}
              onMouseOver={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)'; (e.currentTarget as HTMLElement).style.background = 'var(--accent-dim)'; }}
              onMouseOut={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.background = 'var(--surface)'; }}
            >
              <div style={{ width: 40, height: 40, border: '1px dashed var(--border2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Plus size={18} color="var(--text3)" />
              </div>
              <span style={{ fontSize: '0.875rem', color: 'var(--text3)', fontWeight: 600 }}>Create new agent</span>
            </div>
          </Link>
        </div>

      </div>
    </div>
  )
}
