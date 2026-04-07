'use client'
 import { useState } from 'react'
 import { Bot, Upload, X, FileText, ArrowRight, Sparkles } from 'lucide-react'
 import Link from 'next/link'

 export default function NewAgentPage() {
   const [name, setName] = useState('')
   const [prompt, setPrompt] = useState('')
   const [files, setFiles] = useState<string[]>([])
   const [step, setStep] = useState(1)

   return (
     <div style={{ marginLeft: '240px', minHeight: '100vh', background: 'var(--bg)' }}>
       <div style={{ borderBottom: '1px solid var(--border)', padding: '1rem 2rem' }}>
         <h1 style={{ fontWeight: 800, fontSize: '1.25rem' }}>Create Agent</h1>
         <p className="mono" style={{ color: 'var(--text3)', fontSize: '0.75rem' }}>Configure your new AI agent</p>
       </div>

       {/* Steps */}
       <div style={{ borderBottom: '1px solid var(--border)', padding: '0 2rem', display: 'flex', gap: 0 }}>
         {['Identity', 'Knowledge', 'Review'].map((s, i) => (
           <button key={s} onClick={() => setStep(i+1)}
             style={{ padding: '1rem 1.5rem', background: 'none', border: 'none', borderBottom: step === i+1 ? '2px solid var(--accent)' : '2px solid transparent',
               color: step === i+1 ? 'var(--accent)' : 'var(--text3)', fontFamily: 'Syne', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}>
             {String(i+1).padStart(2,'0')} {s}
           </button>
         ))}
       </div>

       <div style={{ padding: '2rem', maxWidth: '640px' }}>
         {step === 1 && (
           <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
             <div>
               <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Agent Name</label>
               <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Support Agent, Docs Bot..." />
             </div>
             <div>
               <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                 System Prompt <span style={{ color: 'var(--text3)', fontWeight: 400, textTransform: 'none' }}>— defines personality</span>
               </label>
               <textarea className="input" rows={6} value={prompt} onChange={e => setPrompt(e.target.value)}
                 placeholder="You are a helpful support agent for Acme Corp. Answer questions clearly and concisely based on the provided documentation. If you don't know the answer, say so." />
               <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text3)', marginTop: '0.5rem' }}>{prompt.length} / 2000 chars</div>
             </div>
             <button className="btn-accent" onClick={() => setStep(2)} style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               Next: Knowledge Base <ArrowRight size={14} />
             </button>
           </div>
         )}

         {step === 2 && (
           <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
             <div>
               <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Upload Files</label>
               <div style={{ border: '2px dashed var(--border)', padding: '3rem', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s' }}
                 onMouseOver={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)'}
                 onMouseOut={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'}>
                 <Upload size={32} color="var(--text3)" style={{ margin: '0 auto 1rem' }} />
                 <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>Drop files here</div>
                 <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--text3)' }}>PDF, MD, TXT — up to 50MB each</div>
               </div>
             </div>
             <button className="btn-accent" onClick={() => setStep(3)} style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               Next: Review <ArrowRight size={14} />
             </button>
           </div>
         )}

         {step === 3 && (
           <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
             <div className="card" style={{ padding: '1.5rem' }}>
               <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                 <div style={{ width: 48, height: 48, background: 'var(--accent-dim)', border: '1px solid rgba(0,255,136,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                   <Bot size={22} color="var(--accent)" />
                 </div>
                 <div>
                   <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{name || 'Unnamed Agent'}</div>
                   <div className="badge badge-green">Ready to deploy</div>
                 </div>
               </div>
               <p style={{ fontSize: '0.85rem', color: 'var(--text2)', fontStyle: prompt ? 'normal' : 'italic' }}>{prompt || 'No system prompt set'}</p>
             </div>
             <Link href="/dashboard">
               <button className="btn-accent" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                 <Sparkles size={14} /> Create Agent
               </button>
             </Link>
           </div>
         )}
       </div>
     </div>
   )
 }

