'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Mail, Star, Trash2, Eye, EyeOff, Loader2, Reply } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/hooks/useAuth'
import { Message } from '@/types'
import { formatDate, cn } from '@/lib/utils'

export default function AdminMessagesPage() {
  const { getAuthHeaders } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Message | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  const fetchMessages = useCallback(async () => {
    try {
      const headers = await getAuthHeaders()
      const res = await fetch('/api/messages', { headers: headers as Record<string, string> })
      const data = await res.json()
      if (data.success) setMessages(data.data)
    } catch {
      toast.error('Failed to load messages')
    } finally {
      setLoading(false)
    }
  }, [getAuthHeaders])

  useEffect(() => { fetchMessages() }, [fetchMessages])

  async function markRead(msg: Message, read: boolean) {
    try {
      const headers = await getAuthHeaders()
      await fetch(`/api/messages/${msg.id}`, {
        method: 'PATCH',
        headers: { ...headers as Record<string, string>, 'Content-Type': 'application/json' },
        body: JSON.stringify({ read }),
      })
      setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, read } : m))
    } catch {
      toast.error('Update failed')
    }
  }

  async function toggleStar(msg: Message) {
    try {
      const headers = await getAuthHeaders()
      await fetch(`/api/messages/${msg.id}`, {
        method: 'PATCH',
        headers: { ...headers as Record<string, string>, 'Content-Type': 'application/json' },
        body: JSON.stringify({ starred: !msg.starred }),
      })
      setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, starred: !m.starred } : m))
    } catch {
      toast.error('Update failed')
    }
  }

  async function handleDelete(msg: Message) {
    if (!confirm('Delete this message?')) return
    setDeleting(msg.id)
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`/api/messages/${msg.id}`, {
        method: 'DELETE',
        headers: headers as Record<string, string>,
      })
      const data = await res.json()
      if (data.success) {
        setMessages(prev => prev.filter(m => m.id !== msg.id))
        if (selected?.id === msg.id) setSelected(null)
        toast.success('Message deleted')
      }
    } catch {
      toast.error('Delete failed')
    } finally {
      setDeleting(null)
    }
  }

  function openMessage(msg: Message) {
    setSelected(msg)
    if (!msg.read) markRead(msg, true)
  }

  const unread = messages.filter(m => !m.read).length

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display text-3xl text-[#E8F4FF]">Messages<span className="text-[#38BDF8]">.</span></h1>
        <p className="font-body text-sm text-[rgba(148,185,220,0.5)] mt-1">
          {messages.length} total · <span className="text-[#38BDF8]">{unread} unread</span>
        </p>
      </div>

      <div className="flex gap-4 h-[calc(100vh-200px)]">
        {/* Message list */}
        <div className="w-80 flex-shrink-0 space-y-2 overflow-y-auto">
          {loading ? (
            [1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton h-20 rounded-xl" />)
          ) : messages.length === 0 ? (
            <div className="card-dark p-8 text-center">
              <Mail className="text-ink-600 mx-auto mb-2" size={24} />
              <p className="font-body text-sm text-[rgba(148,185,220,0.5)]">No messages yet</p>
            </div>
          ) : (
            messages.map((msg, i) => (
              <motion.button
                key={msg.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => openMessage(msg)}
                className={cn(
                  'w-full text-left p-4 rounded-xl border transition-all',
                  selected?.id === msg.id
                    ? 'border-[#38BDF8]/40 bg-[#38BDF8]/5'
                    : 'border-ink-800/40 bg-surface-card hover:border-ink-700',
                  !msg.read && 'border-l-2 border-l-accent'
                )}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className={cn('font-body text-sm truncate', !msg.read ? 'text-surface font-semibold' : 'text-[rgba(148,185,220,0.7)]')}>
                    {msg.name}
                  </p>
                  {msg.starred && <Star size={12} className="text-[#38BDF8] flex-shrink-0 mt-0.5" />}
                </div>
                <p className="font-body text-xs text-[rgba(148,185,220,0.5)] truncate mb-1">{msg.subject}</p>
                <p className="font-mono text-xs text-ink-600">{formatDate(msg.createdAt)}</p>
              </motion.button>
            ))
          )}
        </div>

        {/* Message detail */}
        <div className="flex-1 card-dark overflow-hidden flex flex-col">
          {selected ? (
            <>
              {/* Header */}
              <div className="p-6 border-b border-ink-800/40">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="font-body font-semibold text-surface mb-1">{selected.subject}</h2>
                    <p className="font-mono text-xs text-[rgba(148,185,220,0.5)]">
                      From: <span className="text-[rgba(148,185,220,0.7)]">{selected.name}</span> &lt;{selected.email}&gt;
                    </p>
                    <p className="font-mono text-xs text-ink-600 mt-0.5">{formatDate(selected.createdAt)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => toggleStar(selected)}
                      className={cn('w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
                        selected.starred ? 'bg-accent text-ink' : 'bg-surface-elevated text-[rgba(148,185,220,0.5)] hover:text-[#38BDF8]'
                      )}>
                      <Star size={14} />
                    </button>
                    <button onClick={() => markRead(selected, !selected.read)}
                      className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center text-[rgba(148,185,220,0.5)] hover:text-[#38BDF8] transition-colors">
                      {selected.read ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button onClick={() => handleDelete(selected)} disabled={deleting === selected.id}
                      className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center text-[rgba(148,185,220,0.5)] hover:text-red-400 transition-colors">
                      {deleting === selected.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 p-6 overflow-y-auto">
                <p className="font-body text-sm text-[rgba(148,185,220,0.7)] leading-relaxed whitespace-pre-wrap">
                  {selected.message}
                </p>
              </div>

              {/* Reply */}
              <div className="p-4 border-t border-ink-800/40">
                <a
                  href={`mailto:${selected.email}?subject=Re: ${selected.subject}`}
                  className="btn-primary text-sm justify-center w-full"
                >
                  <Reply size={14} /> Reply via Email
                </a>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Mail className="text-ink-700 mx-auto mb-3" size={40} />
                <p className="font-body text-sm text-ink-500">Select a message to read</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
