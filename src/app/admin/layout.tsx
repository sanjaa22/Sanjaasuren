'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, FolderKanban, User, Image, MessageSquare,
  LogOut, Menu, X, Settings, ExternalLink, Loader2,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { href: '/admin/about', label: 'About', icon: User },
  { href: '/admin/media', label: 'Media', icon: Image },
  { href: '/admin/messages', label: 'Messages', icon: MessageSquare },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, loading, signOut } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (!loading && !user && pathname !== '/admin/login') {
      router.push('/admin/login')
    }
  }, [user, loading, pathname, router])

  async function handleSignOut() {
    const result = await signOut()
    if (result.success) {
      toast.success('Signed out successfully')
      router.push('/admin/login')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050B18] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#38BDF8]" size={32} />
      </div>
    )
  }

  if (!user && pathname !== '/admin/login') return null

  return (
    <div className="min-h-screen bg-[#050B18] flex">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* SIDEBAR */}
      <aside
        className={cn(
          'fixed left-0 top-0 bottom-0 w-64 bg-surface-card border-r border-ink-800/40 z-50',
          'transition-transform duration-300 lg:translate-x-0 lg:relative lg:flex-shrink-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full p-4">
          {/* Logo */}
          <div className="flex items-center gap-3 px-2 py-4 mb-6">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
              <span className="font-mono text-ink font-bold text-sm">A</span>
            </div>
            <div>
              <p className="font-body font-semibold text-surface text-sm">Admin Panel</p>
              <p className="font-mono text-xs text-ink-500 truncate">{user?.email}</p>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 space-y-1">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'admin-sidebar-link',
                  pathname === href || pathname.startsWith(href + '/') ? 'active' : ''
                )}
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
          </nav>

          {/* Bottom links */}
          <div className="space-y-1 pt-4 border-t border-ink-800/40">
            <Link href="/" target="_blank" className="admin-sidebar-link">
              <ExternalLink size={16} /> View Portfolio
            </Link>
            <button
              onClick={handleSignOut}
              className="admin-sidebar-link w-full text-left hover:text-red-400 hover:bg-red-400/5"
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-14 bg-surface-card/80 border-b border-ink-800/40 backdrop-blur-md flex items-center px-6 gap-4 flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden text-[rgba(148,185,220,0.5)] hover:text-[#38BDF8] transition-colors"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="flex-1">
            <p className="font-body text-sm font-medium text-[#E8F4FF] capitalize">
              {navItems.find(item => pathname.startsWith(item.href))?.label ?? 'Admin'}
            </p>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
