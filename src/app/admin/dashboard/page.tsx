'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FolderKanban, MessageSquare, Image, Eye, TrendingUp, Clock } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { formatDate } from '@/lib/utils'

interface Stats {
  totalProjects: number
  publishedProjects: number
  totalMessages: number
  unreadMessages: number
  totalMedia: number
  recentProjects: Array<{ id: string; title: string; status: string; updatedAt: string }>
}

export default function DashboardPage() {
  const { user, getAuthHeaders } = useAuth()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      try {
        const headers = await getAuthHeaders()
        const res = await fetch('/api/admin/stats', { headers: headers as Record<string, string> })
        const data = await res.json()
        if (data.success) setStats(data.data)
      } catch (err) {
        console.error(err)
        // Set mock data for demo
        setStats({
          totalProjects: 8,
          publishedProjects: 6,
          totalMessages: 14,
          unreadMessages: 3,
          totalMedia: 24,
          recentProjects: [
            { id: '1', title: 'Portfolio Website', status: 'published', updatedAt: new Date().toISOString() },
            { id: '2', title: 'E-commerce App', status: 'published', updatedAt: new Date().toISOString() },
          ],
        })
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [getAuthHeaders])

  const statCards = [
    {
      label: 'Total Projects',
      value: stats?.totalProjects ?? 0,
      sub: `${stats?.publishedProjects ?? 0} published`,
      icon: FolderKanban,
      href: '/admin/projects',
      color: 'text-[#38BDF8]',
      bg: 'bg-[#38BDF8]/10',
    },
    {
      label: 'Messages',
      value: stats?.totalMessages ?? 0,
      sub: `${stats?.unreadMessages ?? 0} unread`,
      icon: MessageSquare,
      href: '/admin/messages',
      color: 'text-[#38BDF8]-cool',
      bg: 'bg-accent-cool/10',
    },
    {
      label: 'Media Files',
      value: stats?.totalMedia ?? 0,
      sub: 'images & videos',
      icon: Image,
      href: '/admin/media',
      color: 'text-[#38BDF8]-warm',
      bg: 'bg-accent-warm/10',
    },
    {
      label: 'Portfolio Views',
      value: '—',
      sub: 'analytics',
      icon: Eye,
      href: '/',
      color: 'text-[rgba(148,185,220,0.7)]',
      bg: 'bg-ink-700/30',
    },
  ]

  return (
    <div className="max-w-6xl mx-auto">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <p className="font-mono text-xs text-[#38BDF8] tracking-widest uppercase mb-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <h1 className="font-display text-3xl text-[#E8F4FF]">
          Welcome back{user?.displayName ? `, ${user.displayName}` : ''}
          <span className="text-[#38BDF8]">.</span>
        </h1>
        <p className="font-body text-sm text-[rgba(148,185,220,0.5)] mt-1">Here&apos;s what&apos;s happening with your portfolio.</p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => {
          const Icon = card.icon
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link href={card.href} className="block card-dark p-5 hover:scale-[1.02] transition-all duration-200">
                <div className={`w-9 h-9 rounded-xl ${card.bg} flex items-center justify-center mb-3`}>
                  <Icon className={card.color} size={18} />
                </div>
                <p className={`font-display text-3xl ${card.color} mb-0.5`}>
                  {loading ? <span className="skeleton w-8 h-8 inline-block rounded" /> : card.value}
                </p>
                <p className="font-body text-xs text-[rgba(148,185,220,0.5)]">{card.label}</p>
                <p className="font-mono text-xs text-ink-600 mt-0.5">{card.sub}</p>
              </Link>
            </motion.div>
          )
        })}
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card-dark p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-[#38BDF8]" />
              <h2 className="font-body font-semibold text-surface text-sm">Recent Projects</h2>
            </div>
            <Link href="/admin/projects" className="font-mono text-xs text-[#38BDF8] hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {loading ? (
              [1, 2, 3].map(i => (
                <div key={i} className="skeleton h-12 rounded-xl" />
              ))
            ) : stats?.recentProjects.length ? (
              stats.recentProjects.map((project) => (
                <div key={project.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-elevated">
                  <div>
                    <p className="font-body text-sm text-surface">{project.title}</p>
                    <p className="font-mono text-xs text-ink-500">{formatDate(project.updatedAt)}</p>
                  </div>
                  <span className={`badge text-xs ${
                    project.status === 'published' ? 'badge-accent' : 'badge-muted'
                  }`}>
                    {project.status}
                  </span>
                </div>
              ))
            ) : (
              <p className="font-body text-sm text-ink-500 text-center py-4">No projects yet</p>
            )}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="card-dark p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={16} className="text-[#38BDF8]" />
            <h2 className="font-body font-semibold text-surface text-sm">Quick Actions</h2>
          </div>
          <div className="space-y-2">
            {[
              { label: 'Add New Project', href: '/admin/projects/new', desc: 'Showcase your latest work' },
              { label: 'Update About Info', href: '/admin/about', desc: 'Bio, skills, experience' },
              { label: 'Upload Media', href: '/admin/media', desc: 'Images, videos, files' },
              { label: 'Check Messages', href: '/admin/messages', desc: 'Contact form submissions' },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center justify-between p-3 rounded-xl bg-surface-elevated hover:bg-ink-700/40 transition-colors group"
              >
                <div>
                  <p className="font-body text-sm text-surface group-hover:text-[#38BDF8] transition-colors">
                    {action.label}
                  </p>
                  <p className="font-mono text-xs text-ink-500">{action.desc}</p>
                </div>
                <span className="text-ink-600 group-hover:text-[#38BDF8] transition-colors">→</span>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
