'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Save, Loader2, Upload, Plus, X, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/hooks/useAuth'
import { About } from '@/types'

const SKILL_CATEGORIES = ['Frontend', 'Backend', 'Database', 'DevOps', 'Tools', 'Design', 'Other']

export default function AdminAboutPage() {
  const { getAuthHeaders } = useAuth()
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [about, setAbout] = useState<Partial<About>>({
    name: '',
    title: '',
    shortBio: '',
    bio: '',
    email: '',
    location: '',
    availability: 'Open to opportunities',
    skills: [],
    experience: [],
    education: [],
    socials: [],
    avatarUrl: '',
    resumeUrl: '',
  })

  const fetchAbout = useCallback(async () => {
    try {
      const res = await fetch('/api/about')
      const data = await res.json()
      if (data.success && data.data) setAbout(data.data)
    } catch { console.error('Failed to load about') }
  }, [])

  useEffect(() => { fetchAbout() }, [fetchAbout])

  function update(field: keyof About, value: unknown) {
    setAbout(prev => ({ ...prev, [field]: value }))
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', 'portfolio/avatar')
      const headers = await getAuthHeaders()
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: headers as Record<string, string>,
        body: formData,
      })
      const data = await res.json()
      if (data.success) {
        update('avatarUrl', data.data.secure_url)
        toast.success('Avatar uploaded!')
      }
    } catch { toast.error('Upload failed') }
    finally { setUploading(false) }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const headers = await getAuthHeaders()
      const res = await fetch('/api/about', {
        method: 'PUT',
        headers: { ...headers as Record<string, string>, 'Content-Type': 'application/json' },
        body: JSON.stringify(about),
      })
      const data = await res.json()
      if (data.success) {
        toast.success('About page updated!')
      } else {
        toast.error(data.error || 'Save failed')
      }
    } catch { toast.error('Save failed') }
    finally { setSaving(false) }
  }

  function addSkill() {
    update('skills', [...(about.skills ?? []), { id: Date.now().toString(), name: '', category: 'Frontend', level: 3 }])
  }

  function updateSkill(id: string, field: string, value: unknown) {
    update('skills', about.skills?.map(s => s.id === id ? { ...s, [field]: value } : s))
  }

  function removeSkill(id: string) {
    update('skills', about.skills?.filter(s => s.id !== id))
  }

  function addSocial() {
    update('socials', [...(about.socials ?? []), { platform: 'github', url: '', icon: 'github' }])
  }

  function updateSocial(idx: number, field: string, value: string) {
    const updated = [...(about.socials ?? [])]
    updated[idx] = { ...updated[idx], [field]: value }
    update('socials', updated)
  }

  function removeSocial(idx: number) {
    update('socials', about.socials?.filter((_, i) => i !== idx))
  }

  function addExperience() {
    update('experience', [...(about.experience ?? []), {
      id: Date.now().toString(), company: '', role: '', startDate: '', current: false, description: '', technologies: []
    }])
  }

  function updateExperience(id: string, field: string, value: unknown) {
    update('experience', about.experience?.map(e => e.id === id ? { ...e, [field]: value } : e))
  }

  function removeExperience(id: string) {
    update('experience', about.experience?.filter(e => e.id !== id))
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl text-[#E8F4FF]">About Page<span className="text-[#38BDF8]">.</span></h1>
          <p className="font-body text-sm text-[rgba(148,185,220,0.5)] mt-1">Manage your personal information</p>
        </div>
        <button onClick={handleSubmit} disabled={saving} className="btn-primary disabled:opacity-50">
          {saving ? <><Loader2 className="animate-spin" size={16} /> Saving...</> : <><Save size={16} /> Save Changes</>}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile */}
        <div className="card-dark p-6">
          <h2 className="font-body font-semibold text-surface text-sm mb-5">Profile</h2>
          <div className="flex gap-6">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <div className="w-24 h-24 rounded-2xl bg-surface-elevated overflow-hidden mb-2 relative">
                {about.avatarUrl ? (
                  <Image src={about.avatarUrl} alt="Avatar" fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="text-ink-600" size={32} />
                  </div>
                )}
              </div>
              <label className="btn-secondary text-xs px-3 py-1.5 cursor-pointer block text-center">
                {uploading ? <Loader2 className="animate-spin inline" size={12} /> : <><Upload size={12} className="inline mr-1" />Upload</>}
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={uploading} />
              </label>
            </div>

            <div className="flex-1 grid md:grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name</label>
                <input value={about.name} onChange={e => update('name', e.target.value)} className="input-field" placeholder="John Doe" />
              </div>
              <div>
                <label className="label">Title / Role</label>
                <input value={about.title} onChange={e => update('title', e.target.value)} className="input-field" placeholder="Full-Stack Developer" />
              </div>
              <div>
                <label className="label">Email</label>
                <input value={about.email} onChange={e => update('email', e.target.value)} className="input-field" type="email" placeholder="hello@example.com" />
              </div>
              <div>
                <label className="label">Location</label>
                <input value={about.location} onChange={e => update('location', e.target.value)} className="input-field" placeholder="San Francisco, CA" />
              </div>
              <div>
                <label className="label">Availability</label>
                <input value={about.availability} onChange={e => update('availability', e.target.value)} className="input-field" placeholder="Open to opportunities" />
              </div>
              <div>
                <label className="label">Resume URL</label>
                <input value={about.resumeUrl} onChange={e => update('resumeUrl', e.target.value)} className="input-field" placeholder="https://..." type="url" />
              </div>
            </div>
          </div>
          <div className="mt-4">
            <label className="label">Short Bio</label>
            <textarea value={about.shortBio} onChange={e => update('shortBio', e.target.value)} className="textarea-field min-h-[70px]" placeholder="One-liner bio shown on hero section..." />
          </div>
          <div className="mt-4">
            <label className="label">Full Bio</label>
            <textarea value={about.bio} onChange={e => update('bio', e.target.value)} className="textarea-field min-h-[120px]" placeholder="Detailed bio shown on about section..." />
          </div>
        </div>

        {/* Social Links */}
        <div className="card-dark p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-body font-semibold text-surface text-sm">Social Links</h2>
            <button type="button" onClick={addSocial} className="btn-ghost text-xs"><Plus size={14} /> Add</button>
          </div>
          <div className="space-y-3">
            {about.socials?.map((social, idx) => (
              <div key={idx} className="flex gap-3">
                <select value={social.platform} onChange={e => updateSocial(idx, 'platform', e.target.value)} className="input-field w-32">
                  {['github', 'linkedin', 'twitter', 'email', 'website', 'dribbble'].map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                <input value={social.url} onChange={e => updateSocial(idx, 'url', e.target.value)}
                  className="input-field flex-1" placeholder="https://..." />
                <button type="button" onClick={() => removeSocial(idx)}
                  className="w-10 flex-shrink-0 flex items-center justify-center text-ink-500 hover:text-red-400 transition-colors">
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Skills */}
        <div className="card-dark p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-body font-semibold text-surface text-sm">Skills</h2>
            <button type="button" onClick={addSkill} className="btn-ghost text-xs"><Plus size={14} /> Add</button>
          </div>
          <div className="space-y-3">
            {about.skills?.map(skill => (
              <div key={skill.id} className="flex gap-3 items-center">
                <input value={skill.name} onChange={e => updateSkill(skill.id, 'name', e.target.value)}
                  className="input-field flex-1" placeholder="Skill name" />
                <select value={skill.category} onChange={e => updateSkill(skill.id, 'category', e.target.value)}
                  className="input-field w-32">
                  {SKILL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={skill.level} onChange={e => updateSkill(skill.id, 'level', Number(e.target.value))}
                  className="input-field w-20">
                  {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}/5</option>)}
                </select>
                <button type="button" onClick={() => removeSkill(skill.id)}
                  className="w-8 flex-shrink-0 flex items-center justify-center text-ink-500 hover:text-red-400">
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Experience */}
        <div className="card-dark p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-body font-semibold text-surface text-sm">Experience</h2>
            <button type="button" onClick={addExperience} className="btn-ghost text-xs"><Plus size={14} /> Add</button>
          </div>
          <div className="space-y-4">
            {about.experience?.map(exp => (
              <div key={exp.id} className="p-4 rounded-xl bg-surface-elevated space-y-3">
                <div className="grid md:grid-cols-2 gap-3">
                  <input value={exp.company} onChange={e => updateExperience(exp.id, 'company', e.target.value)}
                    className="input-field" placeholder="Company name" />
                  <input value={exp.role} onChange={e => updateExperience(exp.id, 'role', e.target.value)}
                    className="input-field" placeholder="Your role" />
                  <input value={exp.startDate} onChange={e => updateExperience(exp.id, 'startDate', e.target.value)}
                    className="input-field" placeholder="Start date (e.g. 2022-01)" type="month" />
                  <div className="flex gap-3 items-center">
                    <input value={exp.endDate ?? ''} onChange={e => updateExperience(exp.id, 'endDate', e.target.value)}
                      className="input-field flex-1" placeholder="End date" type="month" disabled={exp.current} />
                    <label className="flex items-center gap-2 text-xs text-[rgba(148,185,220,0.5)] cursor-pointer whitespace-nowrap">
                      <input type="checkbox" checked={exp.current} onChange={e => updateExperience(exp.id, 'current', e.target.checked)} className="accent-accent" />
                      Current
                    </label>
                  </div>
                </div>
                <textarea value={exp.description} onChange={e => updateExperience(exp.id, 'description', e.target.value)}
                  className="textarea-field min-h-[60px]" placeholder="Description..." />
                <div className="flex justify-end">
                  <button type="button" onClick={() => removeExperience(exp.id)}
                    className="btn-ghost text-xs text-red-400 hover:text-red-300"><X size={14} /> Remove</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? <><Loader2 className="animate-spin" size={16} /> Saving...</> : <><Save size={16} /> Save All Changes</>}
          </button>
        </div>
      </form>
    </div>
  )
}
