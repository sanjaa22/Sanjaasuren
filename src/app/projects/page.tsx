'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowLeft, ExternalLink, Github, Search, Filter } from 'lucide-react'
import { Project } from '@/types'

const ALL_CATEGORIES = ['All', 'Web App', 'Mobile App', 'API', 'UI/UX', 'Open Source', 'Other']

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch('/api/projects?status=published')
        const data = await res.json()
        if (data.success) setProjects(data.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchProjects()
  }, [])

  const filtered = projects.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase()) ||
      p.techStack?.some(t => t.toLowerCase().includes(search.toLowerCase()))
    const matchCategory = category === 'All' || p.category === category
    return matchSearch && matchCategory
  })

  return (
    <main className="min-h-screen" style={{ backgroundColor: '#050B18' }}>
      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md" style={{ borderBottom: '1px solid rgba(56,189,248,0.1)', background: 'rgba(5,11,24,0.85)' }}>
        <div className="container-main flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-body text-sm transition-colors duration-200"
            style={{ color: 'rgba(148,185,220,0.6)' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#38BDF8')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(148,185,220,0.6)')}>
            <ArrowLeft size={16} /> Back to Portfolio
          </Link>
          <span className="font-mono text-xs tracking-widest" style={{ color: 'rgba(56,189,248,0.4)' }}>ALL PROJECTS</span>
        </div>
      </nav>

      <div className="container-main pt-32 pb-24">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <p className="section-label mb-4">Portfolio</p>
          <h1 className="font-display mb-4" style={{ fontSize: 'clamp(3rem, 7vw, 5rem)', color: '#E8F4FF' }}>
            All Projects
            <span style={{ background: 'linear-gradient(135deg, #38BDF8, #6366F1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>.</span>
          </h1>
          <p className="font-body" style={{ color: 'rgba(148,185,220,0.5)' }}>{projects.length} projects · full-stack & beyond</p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col md:flex-row gap-4 mb-10"
        >
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2" size={16} style={{ color: 'rgba(56,189,248,0.4)' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, tech, description..."
              className="input-field pl-11"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {ALL_CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className="px-4 py-2 rounded-full text-xs font-mono transition-all duration-200"
                style={category === cat ? {
                  background: 'linear-gradient(135deg, #38BDF8, #6366F1)',
                  color: '#050B18',
                  boxShadow: '0 4px 15px rgba(56,189,248,0.3)',
                } : {
                  background: 'rgba(14,30,58,0.8)',
                  border: '1px solid rgba(56,189,248,0.15)',
                  color: 'rgba(148,185,220,0.6)',
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton h-72 rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <Filter className="mx-auto mb-4" size={40} style={{ color: 'rgba(56,189,248,0.2)' }} />
            <p className="font-body" style={{ color: 'rgba(148,185,220,0.5)' }}>No projects match your filters</p>
            <button onClick={() => { setSearch(''); setCategory('All') }} className="btn-ghost mt-4">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project, i) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card-dark group overflow-hidden transition-all duration-300"
              >
                {/* Image */}
                <div className="relative aspect-video overflow-hidden" style={{ background: 'rgba(14,30,58,0.8)' }}>
                  {project.imageUrl ? (
                    <Image
                      src={project.imageUrl}
                      alt={project.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-grid">
                      <span className="font-display text-4xl" style={{ color: 'rgba(56,189,248,0.2)' }}>{project.title[0]}</span>
                    </div>
                  )}
                  {project.featured && (
                    <span className="absolute top-3 left-3 badge-accent text-xs">Featured</span>
                  )}
                  {/* Hover overlay */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3"
                    style={{ background: 'rgba(5,11,24,0.75)' }}>
                    {project.liveUrl && (
                      <a href={project.liveUrl} target="_blank" rel="noopener noreferrer"
                        className="w-10 h-10 rounded-full flex items-center justify-center hover:scale-110 transition-transform"
                        style={{ background: 'linear-gradient(135deg, #38BDF8, #6366F1)', color: '#050B18' }}>
                        <ExternalLink size={16} />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer"
                        className="w-10 h-10 rounded-full flex items-center justify-center hover:scale-110 transition-transform"
                        style={{ background: 'rgba(14,30,58,0.9)', border: '1px solid rgba(56,189,248,0.3)', color: '#38BDF8' }}>
                        <Github size={16} />
                      </a>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <span className="font-mono text-xs tracking-widest uppercase" style={{ color: 'rgba(56,189,248,0.5)' }}>{project.category}</span>
                  </div>
                  <h3 className="font-display text-xl mb-2 transition-colors duration-200" style={{ color: '#E8F4FF' }}>
                    {project.title}
                  </h3>
                  <p className="font-body text-sm leading-relaxed mb-4 line-clamp-2" style={{ color: 'rgba(148,185,220,0.6)' }}>
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack?.slice(0, 4).map(tech => (
                      <span key={tech} className="badge-muted text-xs">{tech}</span>
                    ))}
                    {(project.techStack?.length ?? 0) > 4 && (
                      <span className="badge-muted text-xs">+{(project.techStack?.length ?? 0) - 4}</span>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
