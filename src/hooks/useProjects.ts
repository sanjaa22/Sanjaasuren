'use client'

import { useState, useEffect } from 'react'
import { Project } from '@/types'

export function useProjects(filter?: { featured?: boolean; status?: string }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchProjects() {
      try {
        const params = new URLSearchParams()
        if (filter?.featured !== undefined) params.set('featured', String(filter.featured))
        if (filter?.status) params.set('status', filter.status)

        const res = await fetch(`/api/projects?${params}`)
        const data = await res.json()

        if (data.success) {
          setProjects(data.data)
        } else {
          setError(data.error || 'Failed to fetch projects')
        }
      } catch {
        setError('Network error')
      } finally {
        setLoading(false)
      }
    }

    fetchProjects()
  }, [filter?.featured, filter?.status])

  return { projects, loading, error }
}

export function useProject(slug: string) {
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return

    async function fetchProject() {
      try {
        const res = await fetch(`/api/projects/${slug}`)
        const data = await res.json()

        if (data.success) {
          setProject(data.data)
        } else {
          setError(data.error || 'Project not found')
        }
      } catch {
        setError('Network error')
      } finally {
        setLoading(false)
      }
    }

    fetchProject()
  }, [slug])

  return { project, loading, error }
}
