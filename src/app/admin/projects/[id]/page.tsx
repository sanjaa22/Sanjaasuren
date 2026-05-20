'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowLeft, Upload, X, Loader2, Save, Star, Globe, Github } from 'lucide-react'
import toast from 'react-hot-toast'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { Project } from '@/types'
import { slugify } from '@/lib/utils'

const CATEGORIES = ['Web App', 'Mobile App', 'API', 'UI/UX', 'Open Source', 'Other']
const COMMON_TECH = ['React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL', 'MongoDB', 'Firebase', 'Docker', 'AWS', 'Tailwind CSS', 'GraphQL']

export default function ProjectFormPage() {
  const router = useRouter()
  const params = useParams()
  const isNew = params.id === 'new'
  const { getAuthHeaders } = useAuth()

  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [form, setForm] = useState<Partial<Project>>({
    title: '',
    slug: '',
    description: '',
    longDescription: '',
    category: 'Web App',
    techStack: [],
    tags: [],
    liveUrl: '',
    githubUrl: '',
    featured: false,
    status: 'draft',
    imageUrl: '',
  })
  const [techInput, setTechInput] = useState('')
  const [tagInput, setTagInput] = useState('')

  const fetchProject = useCallback(async () => {
    if (isNew) return
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`/api/projects/${params.id}`, { headers: headers as Record<string, string> })
      const data = await res.json()
      if (data.success) setForm(data.data)
    } catch {
      toast.error('Failed to load project')
    }
  }, [isNew, params.id, getAuthHeaders])

  useEffect(() => { fetchProject() }, [fetchProject])

  function update(field: keyof Project, value: unknown) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function handleTitleChange(title: string) {
    setForm(prev => ({ ...prev, title, slug: slugify(title) }))
  }

  function addTech(tech: string) {
    const trimmed = tech.trim()
    if (trimmed && !form.techStack?.includes(trimmed)) {
      update('techStack', [...(form.techStack ?? []), trimmed])
    }
    setTechInput('')
  }

  function removeTech(tech: string) {
    update('techStack', form.techStack?.filter(t => t !== tech) ?? [])
  }

  function addTag(tag: string) {
    const trimmed = tag.trim()
    if (trimmed && !form.tags?.includes(trimmed)) {
      update('tags', [...(form.tags ?? []), trimmed])
    }
    setTagInput('')
  }

  function removeTag(tag: string) {
    update('tags', form.tags?.filter(t => t !== tag) ?? [])
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', 'portfolio/projects')

      const headers = await getAuthHeaders()
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: headers as Record<string, string>,
        body: formData,
      })
      const data = await res.json()
      if (data.success) {
        update('imageUrl', data.data.secure_url)
        toast.success('Image uploaded!')
      } else {
        toast.error(data.error || 'Upload failed')
      }
    } catch {
      toast.error('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title || !form.description) {
      toast.error('Title and description are required')
      return
    }

    setSaving(true)
    try {
      const headers = await getAuthHeaders()
      const method = isNew ? 'POST' : 'PUT'
      const url = isNew ? '/api/projects' : `/api/projects/${params.id}`

      const res = await fetch(url, {
        method,
        headers: { ...headers as Record<string, string>, 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (data.success) {
        toast.success(isNew ? 'Project created!' : 'Project updated!')
        router.push('/admin/projects')
      } else {
        toast.error(data.error || 'Save failed')
      }
    } catch {
      toast.error('Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/projects" className="w-9 h-9 rounded-xl bg-surface-elevated flex items-center justify-center text-ink-400 hover:text-accent transition-colors">
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="font-display text-2xl text-surface-DEFAULT">
            {isNew ? 'New Project' : 'Edit Project'}<span className="text-accent">.</span>
          </h1>
          <p className="font-mono text-xs text-ink-500">{form.slug || 'slug will appear here'}</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <button
            onClick={() => update('featured', !form.featured)}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
              form.featured ? 'bg-accent text-ink' : 'bg-surface-elevated text-ink-400 hover:text-accent'
            }`}
            title="Toggle featured"
          >
            <Star size={16} />
          </button>
          <select
            value={form.status}
            onChange={e => update('status', e.target.value)}
            className="input-field w-auto py-2 px-3 text-xs"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left column */}
          <div className="space-y-5">
            <div className="card-dark p-6 space-y-4">
              <h2 className="font-body font-semibold text-surface text-sm">Basic Info</h2>

              <div>
                <label className="label">Title *</label>
                <input value={form.title} onChange={e => handleTitleChange(e.target.value)}
                  className="input-field" placeholder="My Awesome Project" required />
              </div>

              <div>
                <label className="label">Slug</label>
                <input value={form.slug} onChange={e => update('slug', e.target.value)}
                  className="input-field font-mono text-xs" placeholder="my-awesome-project" />
              </div>

              <div>
                <label className="label">Category</label>
                <select value={form.category} onChange={e => update('category', e.target.value)}
                  className="input-field">
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="label">Short Description *</label>
                <textarea value={form.description} onChange={e => update('description', e.target.value)}
                  className="textarea-field min-h-[80px]" placeholder="Brief project description..." required />
              </div>

              <div>
                <label className="label">Full Description</label>
                <textarea value={form.longDescription} onChange={e => update('longDescription', e.target.value)}
                  className="textarea-field min-h-[150px]" placeholder="Detailed description, markdown supported..." />
              </div>
            </div>

            <div className="card-dark p-6 space-y-4">
              <h2 className="font-body font-semibold text-surface text-sm">Links</h2>
              <div>
                <label className="label">Live URL</label>
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-500" size={14} />
                  <input value={form.liveUrl} onChange={e => update('liveUrl', e.target.value)}
                    className="input-field pl-10" placeholder="https://myproject.com" type="url" />
                </div>
              </div>
              <div>
                <label className="label">GitHub URL</label>
                <div className="relative">
                  <Github className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-500" size={14} />
                  <input value={form.githubUrl} onChange={e => update('githubUrl', e.target.value)}
                    className="input-field pl-10" placeholder="https://github.com/user/repo" type="url" />
                </div>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-5">
            {/* Image upload */}
            <div className="card-dark p-6">
              <h2 className="font-body font-semibold text-surface text-sm mb-4">Cover Image</h2>
              {form.imageUrl ? (
                <div className="relative aspect-video rounded-xl overflow-hidden bg-surface-elevated mb-3">
                  <Image src={form.imageUrl} alt="Cover" fill className="object-cover" />
                  <button type="button" onClick={() => update('imageUrl', '')}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-ink/80 flex items-center justify-center text-white hover:bg-red-500 transition-colors">
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <label className="aspect-video rounded-xl border-2 border-dashed border-ink-700 hover:border-accent/40 flex flex-col items-center justify-center cursor-pointer transition-all mb-3 block">
                  {uploading ? (
                    <Loader2 className="animate-spin text-accent" size={24} />
                  ) : (
                    <>
                      <Upload className="text-ink-500 mb-2" size={24} />
                      <p className="font-body text-sm text-ink-500">Click to upload image</p>
                      <p className="font-mono text-xs text-ink-700 mt-1">PNG, JPG, WebP up to 10MB</p>
                    </>
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                </label>
              )}
              <input value={form.imageUrl} onChange={e => update('imageUrl', e.target.value)}
                className="input-field text-xs" placeholder="Or paste image URL..." />
            </div>

            {/* Tech Stack */}
            <div className="card-dark p-6">
              <h2 className="font-body font-semibold text-surface text-sm mb-4">Tech Stack</h2>
              <div className="flex flex-wrap gap-2 mb-3">
                {form.techStack?.map(tech => (
                  <span key={tech} className="badge-muted flex items-center gap-1">
                    {tech}
                    <button type="button" onClick={() => removeTech(tech)} className="hover:text-red-400 transition-colors">
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2 mb-3">
                <input value={techInput} onChange={e => setTechInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTech(techInput) }}}
                  className="input-field text-xs" placeholder="Add technology..." />
                <button type="button" onClick={() => addTech(techInput)} className="btn-secondary text-xs px-3 py-2">Add</button>
              </div>
              <div className="flex flex-wrap gap-1">
                {COMMON_TECH.filter(t => !form.techStack?.includes(t)).map(tech => (
                  <button key={tech} type="button" onClick={() => addTech(tech)}
                    className="text-xs px-2 py-1 rounded-lg bg-surface-elevated text-ink-400 hover:text-accent hover:bg-accent/5 transition-all">
                    + {tech}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div className="card-dark p-6">
              <h2 className="font-body font-semibold text-surface text-sm mb-4">Tags</h2>
              <div className="flex flex-wrap gap-2 mb-3">
                {form.tags?.map(tag => (
                  <span key={tag} className="badge-accent flex items-center gap-1">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-400">
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={tagInput} onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(tagInput) }}}
                  className="input-field text-xs" placeholder="Add tag..." />
                <button type="button" onClick={() => addTag(tagInput)} className="btn-secondary text-xs px-3 py-2">Add</button>
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3">
          <Link href="/admin/projects" className="btn-secondary">Cancel</Link>
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? <><Loader2 className="animate-spin" size={16} /> Saving...</> : <><Save size={16} /> Save Project</>}
          </button>
        </div>
      </form>
    </div>
  )
}
