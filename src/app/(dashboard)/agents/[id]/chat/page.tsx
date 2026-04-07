 'use client'
 import { useState, useRef, useEffect } from 'react'
 import { Bot, Send, ArrowLeft, FileText, Zap } from 'lucide-react'
 import Link from 'next/link'

 const MOCK_RESPONSES: Record<string, string> = {
   default: "I found relevant information in your documents. Based on the indexed content, here's what I can tell you: this appears to be covered in the documentation. Would you like me to find more specific details?"
 }

 export default function ChatPage({ params }: { params: { id: string } }) {
   const [messages, setMessages] = useState([
     { role: 'assistant', content: "Hi! I'm your AI agent. I've been trained on your uploaded documents. Ask me anything!" }
   ])
   const [input, setInput] = useState('')
   const [isTyping, setIsTyping] = useState(false)
   const endRef = useRef<HTMLDivElement>(null)

   useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

   const sendMessage = async () => {
     if (!input.trim()) return
     const userMsg = input
     setInput('')
     setMessages(prev => [...prev, { role: 'user', content: userMsg }])
     setIsTyping(true)
     setTimeout(() => {
       setIsTyping(false)
       setMessages(prev => [...prev, { role: 'assistant', content: MOCK_RESPONSES.default }])
     }, 1500)
   }

   return (
     <div style={{ marginLeft: '240px', height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
       {/* Header */}
       <div style={{ borderBottom: '1px solid var(--border)', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
         <Link href="/dashboard"><button style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', padding: '4px' }}><ArrowLeft size={18} /></button></Link>
         <div style={{ width: 36, height: 36, background: 'var(--accent-dim)', border: '1px solid rgba(0,255,136,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
           <Bot size={16} color="var(--accent)" />
         </div>
         <div>
           <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Support Agent</div>
           <div className="badge badge-green" style={{ fontSize: '0.65rem' }}>● online</div>
         </div>
         <div style={{ marginLeft: 'auto', display: 'flex', gap: '1rem' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
             <FileText size={13} color="var(--text3)" />
             <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>8 files</span>
           </div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
             <Zap size={13} color="var(--text3)" />
             <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>1.2s avg</span>
           </div>
         </div>
       </div>

       {/* Messages */}
       <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
         {messages.map((msg, i) => (
           <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
             {msg.role === 'assistant' && (
               <div style={{ width: 28, height: 28, background: 'var(--accent-dim)', border: '1px solid rgba(0,255,136,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '0.5rem', flexShrink: 0 }}>
                 <Bot size={13} color="var(--accent)" />
               </div>
             )}
             <div className={msg.role === 'user' ? 'bubble-user mono' : 'bubble-agent mono'} style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>
               {msg.content}
             </div>
           </div>
         ))}
         {isTyping && (
           <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
             <div style={{ width: 28, height: 28, background: 'var(--accent-dim)', border: '1px solid rgba(0,255,136,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <Bot size={13} color="var(--accent)" />
             </div>
             <div className="bubble-agent" style={{ display: 'flex', gap: '4px', alignItems: 'center', padding: '0.75rem 1rem' }}>
               <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
             </div>
           </div>
         )}
         <div ref={endRef} />
       </div>

       {/* Input */}
       <div style={{ borderTop: '1px solid var(--border)', padding: '1rem 1.5rem', display: 'flex', gap: '0.75rem' }}>
         <input className="input mono" value={input} onChange={e => setInput(e.target.value)}
           onKeyDown={e => e.key === 'Enter' && sendMessage()}
           placeholder="Ask your agent anything..." style={{ flex: 1, fontSize: '0.875rem' }} />
         <button className="btn-accent" onClick={sendMessage} style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
           <Send size={14} /> Send
         </button>
       </div>
     </div>
   )
 }
