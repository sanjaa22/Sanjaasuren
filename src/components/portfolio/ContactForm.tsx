'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send, Loader2, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  function update(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.success) {
        setSent(true)
        toast.success('Message sent!')
        setForm({ name: '', email: '', subject: '', message: '' })
      } else {
        toast.error(data.error || 'Failed to send')
      }
    } catch {
      toast.error('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="card-dark p-12 text-center"
      >
        <CheckCircle className="text-[#38BDF8] mx-auto mb-4" size={48} />
        <h3 className="font-display text-2xl text-surface mb-2">Message Sent!</h3>
        <p className="font-body text-[rgba(148,185,220,0.5)] mb-6">Thanks for reaching out. I&apos;ll get back to you soon.</p>
        <button onClick={() => setSent(false)} className="btn-ghost text-[#38BDF8]">Send another</button>
      </motion.div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="card-dark p-8 space-y-5">
      <div className="grid md:grid-cols-2 gap-5">
        <div>
          <label className="label">Name *</label>
          <input value={form.name} onChange={e => update('name', e.target.value)}
            className="input-field" placeholder="John Doe" required />
        </div>
        <div>
          <label className="label">Email *</label>
          <input value={form.email} onChange={e => update('email', e.target.value)}
            className="input-field" placeholder="john@example.com" type="email" required />
        </div>
      </div>
      <div>
        <label className="label">Subject</label>
        <input value={form.subject} onChange={e => update('subject', e.target.value)}
          className="input-field" placeholder="Project inquiry..." />
      </div>
      <div>
        <label className="label">Message *</label>
        <textarea value={form.message} onChange={e => update('message', e.target.value)}
          className="textarea-field min-h-[140px]" placeholder="Tell me about your project..." required />
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full justify-center disabled:opacity-50">
        {loading ? <><Loader2 className="animate-spin" size={16} /> Sending...</> : <><Send size={16} /> Send Message</>}
      </button>
    </form>
  )
}
