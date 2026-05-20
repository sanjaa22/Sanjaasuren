'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Plus, Search, Edit, Trash2, Eye, EyeOff, Loader2, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/hooks/useAuth'
import { Project } from '@/types'
import { formatDate, cn } from '@/lib/utils'

export default function AdminProjectsPage() {
  const { getAuthHeaders } = useAuth()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)

  const fetchProjects = useCallback(async () => {
    try {
      const headers = await getAuthHeaders()
      const res = await fetch('/api/projects', { headers: headers as Record<string, string> })
      const data = await res.json()
      if (data.success) setProjects(data.data)
    } catch {
      toast.error('Failed to load projects')
    } finally {
      setLoading(false)
    }
  }, [getAuthHeaders])

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  const filtered = projects.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.toLowerCase().includes(search.toLowerCase())
  )

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return
    setDeleting(id)
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: headers as Record<string, string>,
      })
      const data = await res.json()
      if (data.success) {
        setProjects(prev => prev.filter(p => p.id !== id))
        toast.success('Project deleted')
      } else {
        toast.error(data.error || 'Delete failed')
      }
    } catch {
      toast.error('Delete failed')
    } finally {
      setDeleting(null)
    }
  }

  async function toggleStatus(project: Project) {
    const newStatus = project.status === 'published' ? 'draft' : 'published'
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`/api/projects/${project.id}`, {
        method: 'PATCH',
        headers: { ...headers as Record<string, string>, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      const data = await res.json()
      if (data.success) {
        setProjects(prev => prev.map(p => p.id === project.id ? { ...p, status: newStatus } : p))
        toast.success(`Project ${newStatus}`)
      }
    } catch {
      toast.error('Update failed')
    }
  }

  const statusColor = (status: string) => {
    if (status === 'published') return 'badge-accent'
    if (status === 'draft') return 'badge-muted'
    return 'badge bg-red-500/10 text-red-400 border border-red-500/20'
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl text-[#E8F4FF]">Projects<span className="text-[#38BDF8]">.</span></h1>
          <p className="font-body text-sm text-[rgba(148,185,220,0.5)] mt-1">{projects.length} total projects</p>
        </div>
        <Link href="/admin/projects/new" className="btn-primary">
          <Plus size={16} /> New Project
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-500" size={16} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search projects..."
          className="input-field pl-11"
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton h-20 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-dark p-16 text-center">
          <p className="font-body text-[rgba(148,185,220,0.5)] mb-4">No projects found</p>
          <Link href="/admin/projects/new" className="btn-primary">
            <Plus size={16} /> Create First Project
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="card-dark p-4 flex items-center gap-4 group"
            >
              {/* Thumbnail */}
              <div className="w-16 h-16 rounded-xl bg-surface-elevated flex-shrink-0 overflow-hidden">
                {project.imageUrl ? (
                  <Image src={project.imageUrl} alt={project.title} width={64} height={64}
                    className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-ink-600">
                    <span className="font-mono text-xs">{project.title[0]}</span>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-body font-semibold text-surface text-sm truncate">{project.title}</h3>
                  {project.featured && <Star size={12} className="text-[#38BDF8] flex-shrink-0" />}
                </div>
                <p className="font-body text-xs text-[rgba(148,185,220,0.5)] truncate mb-2">{project.description}</p>
                <div className="flex items-center gap-3">
                  <span className={statusColor(project.status)}>{project.status}</span>
                  <span className="font-mono text-xs text-ink-600">{project.category}</span>
                  <span className="font-mono text-xs text-ink-700">{formatDate(project.updatedAt)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => toggleStatus(project)}
                  title={project.status === 'published' ? 'Unpublish' : 'Publish'}
                  className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center text-[rgba(148,185,220,0.5)] hover:text-[#38BDF8] transition-colors"
                >
                  {project.status === 'published' ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <Link
                  href={`/admin/projects/${project.id}`}
                  className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center text-[rgba(148,185,220,0.5)] hover:text-[#38BDF8] transition-colors"
                >
                  <Edit size={14} />
                </Link>
                <button
                  onClick={() => handleDelete(project.id, project.title)}
                  disabled={deleting === project.id}
                  className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center text-[rgba(148,185,220,0.5)] hover:text-red-400 transition-colors"
                >
                  {deleting === project.id ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
