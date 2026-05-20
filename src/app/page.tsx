'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Github, Linkedin, Mail, ExternalLink, Code2, Layers, Zap, Send, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { About, Project } from '@/types'

export default function HomePage() {
  const [about, setAbout] = useState<About | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sending, setSending] = useState(false)
  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 500], [0, -100])

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error('Please fill in name, email, and message')
      return
    }
    setSending(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.success) {
        toast.success(data.message || 'Message sent successfully!')
        setForm({ name: '', email: '', subject: '', message: '' })
      } else {
        toast.error(data.error || 'Failed to send message')
      }
    } catch {
      toast.error('Failed to send message. Please try again.')
    } finally {
      setSending(false)
    }
  }

  useEffect(() => {
    async function fetchData() {
      try {
        const [aboutRes, projectsRes] = await Promise.all([
          fetch('/api/about'),
          fetch('/api/projects?featured=true&status=published'),
        ])
        const aboutData = await aboutRes.json()
        const projectsData = await projectsRes.json()
        if (aboutData.success) setAbout(aboutData.data)
        if (projectsData.success) setProjects(projectsData.data.slice(0, 3))
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  }

  return (
    <main className="min-h-screen noise-overlay" style={{ backgroundColor: '#050B18' }}>
      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md" style={{ borderBottom: '1px solid rgba(56,189,248,0.1)', background: 'rgba(5,11,24,0.85)' }}>
        <div className="container-main flex items-center justify-between h-16">
          <Link href="/" className="font-mono font-bold text-sm tracking-widest uppercase" style={{ color: '#38BDF8' }}>
            {about?.name?.split(' ')[0] ?? 'Portfolio'}<span style={{ color: 'rgba(56,189,248,0.3)' }}>.</span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            {['Projects', 'About', 'Contact'].map((item) => (
              <Link
                key={item}
                href={`/#${item.toLowerCase()}`}
                className="font-body text-sm transition-colors duration-200"
                style={{ color: 'rgba(148,185,220,0.7)' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#38BDF8')}
                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(148,185,220,0.7)')}
              >
                {item}
              </Link>
            ))}
          </div>
          <Link href="/admin/login" className="btn-secondary text-xs px-4 py-2">
            Admin
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative min-h-screen flex items-center bg-grid pt-16">
        {/* Aurora orbs */}
        <div className="absolute top-1/4 left-1/5 w-[600px] h-[600px] rounded-full blur-[150px] pointer-events-none float-orb"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.08) 0%, rgba(99,102,241,0.04) 50%, transparent 70%)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full blur-[120px] pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.07) 0%, transparent 70%)', animationDelay: '3s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] rounded-full blur-[100px] pointer-events-none opacity-30"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(56,189,248,0.05), rgba(99,102,241,0.05), transparent)' }} />

        {/* Top hero gradient */}
        <div className="absolute top-0 left-0 right-0 h-[500px] pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 70% 60% at 50% -10%, rgba(56,189,248,0.1) 0%, transparent 70%)' }} />

        <motion.div
          style={{ y: heroY }}
          className="container-main relative z-10 py-32"
        >
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-4xl"
          >
            <motion.div variants={itemVariants} className="flex items-center gap-3 mb-8">
              <span className="section-label">✦ Available for work</span>
              <div className="h-px flex-1 max-w-[60px]" style={{ background: 'linear-gradient(to right, #38BDF8, transparent)' }} />
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="font-display leading-none mb-8"
              style={{ fontSize: 'clamp(3.5rem, 10vw, 8rem)', color: '#E8F4FF' }}
            >
              {loading ? (
                <span style={{ opacity: 0.3 }}>Loading...</span>
              ) : (
                <>
                  {about?.name ?? 'Developer'}
                  <span style={{ background: 'linear-gradient(135deg, #38BDF8, #6366F1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>.</span>
                </>
              )}
            </motion.h1>

            <motion.div variants={itemVariants} className="flex items-center gap-4 mb-8">
              <div className="h-px w-12" style={{ background: 'linear-gradient(to right, #38BDF8, #6366F1)' }} />
              <p className="font-mono text-sm tracking-wide" style={{ color: 'rgba(148,185,220,0.7)' }}>
                {about?.title ?? 'Full-Stack Developer'}
              </p>
            </motion.div>

            <motion.p
              variants={itemVariants}
              className="font-body text-lg max-w-2xl leading-relaxed mb-12"
              style={{ color: 'rgba(148,185,220,0.8)' }}
            >
              {about?.shortBio ?? 'Building digital experiences with modern web technologies. Passionate about clean code, performance, and exceptional user experiences.'}
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-4">
              <Link href="/#projects" className="btn-primary">
                View Projects <ArrowRight size={16} />
              </Link>
              <Link href="/#contact" className="btn-secondary">
                Get in Touch
              </Link>
            </motion.div>

            <motion.div variants={itemVariants} className="flex items-center gap-4 mt-12">
              {about?.socials?.map((social) => (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200"
                  style={{ border: '1px solid rgba(56,189,248,0.2)', color: 'rgba(148,185,220,0.5)' }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = '#38BDF8'
                    e.currentTarget.style.color = '#38BDF8'
                    e.currentTarget.style.boxShadow = '0 0 15px rgba(56,189,248,0.2)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'rgba(56,189,248,0.2)'
                    e.currentTarget.style.color = 'rgba(148,185,220,0.5)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  {social.platform === 'github' && <Github size={16} />}
                  {social.platform === 'linkedin' && <Linkedin size={16} />}
                  {social.platform === 'email' && <Mail size={16} />}
                </a>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
          <span className="font-mono text-xs tracking-widest" style={{ color: 'rgba(56,189,248,0.6)' }}>SCROLL</span>
          <div className="w-px h-12" style={{ background: 'linear-gradient(to bottom, rgba(56,189,248,0.6), transparent)' }} />
        </div>
      </section>

      {/* STATS */}
      <section style={{ borderTop: '1px solid rgba(56,189,248,0.08)', borderBottom: '1px solid rgba(56,189,248,0.08)', background: 'rgba(14,30,58,0.5)' }}>
        <div className="container-main py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Projects Completed', value: projects.length + '+' },
              { label: 'Years Experience', value: '3+' },
              { label: 'Technologies', value: '20+' },
              { label: 'Happy Clients', value: '10+' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-4xl font-bold" style={{ background: 'linear-gradient(135deg, #38BDF8, #6366F1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{stat.value}</p>
                <p className="font-body text-xs mt-1 tracking-wide" style={{ color: 'rgba(148,185,220,0.5)' }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="py-32">
        <div className="container-main">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-end justify-between mb-16"
          >
            <div>
              <p className="section-label mb-4">Selected Work</p>
              <h2 className="section-title">Featured<br />Projects<span style={{ background: 'linear-gradient(135deg, #38BDF8, #6366F1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>.</span></h2>
            </div>
            <Link href="/projects" className="btn-ghost hidden md:flex">
              All Projects <ArrowRight size={14} />
            </Link>
          </motion.div>

          <div className="space-y-6">
            {projects.map((project, i) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group card-dark p-8 transition-all duration-300 cursor-pointer"
              >
                <div className="flex flex-col md:flex-row gap-8">
                  {project.imageUrl && (
                    <div className="w-full md:w-64 h-48 rounded-xl overflow-hidden flex-shrink-0" style={{ background: 'rgba(14,30,58,0.8)' }}>
                      <Image
                        src={project.imageUrl}
                        alt={project.title}
                        width={256}
                        height={192}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span className="font-mono text-xs tracking-widest uppercase" style={{ color: 'rgba(56,189,248,0.5)' }}>
                          {project.category}
                        </span>
                        <h3 className="font-display text-2xl mt-1" style={{ color: '#E8F4FF' }}>
                          {project.title}
                        </h3>
                      </div>
                      <div className="flex gap-3">
                        {project.githubUrl && (
                          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer"
                             className="transition-colors duration-200"
                             style={{ color: 'rgba(148,185,220,0.4)' }}
                             onClick={(e) => e.stopPropagation()}
                             onMouseEnter={e => (e.currentTarget.style.color = '#38BDF8')}
                             onMouseLeave={e => (e.currentTarget.style.color = 'rgba(148,185,220,0.4)')}>
                            <Github size={18} />
                          </a>
                        )}
                        {project.liveUrl && (
                          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer"
                             className="transition-colors duration-200"
                             style={{ color: 'rgba(148,185,220,0.4)' }}
                             onClick={(e) => e.stopPropagation()}
                             onMouseEnter={e => (e.currentTarget.style.color = '#38BDF8')}
                             onMouseLeave={e => (e.currentTarget.style.color = 'rgba(148,185,220,0.4)')}>
                            <ExternalLink size={18} />
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="font-body text-sm leading-relaxed mb-4" style={{ color: 'rgba(148,185,220,0.7)' }}>
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {project.techStack?.slice(0, 5).map((tech) => (
                        <span key={tech} className="badge-muted">{tech}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/projects" className="btn-secondary">
              View All Projects <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section className="py-32" style={{ borderTop: '1px solid rgba(56,189,248,0.08)', borderBottom: '1px solid rgba(56,189,248,0.08)', background: 'rgba(14,30,58,0.3)' }}>
        <div className="container-main">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16"
          >
            <p className="section-label mb-4">Expertise</p>
            <h2 className="section-title">Skills &<br />Technologies<span style={{ background: 'linear-gradient(135deg, #38BDF8, #6366F1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>.</span></h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: <Code2 size={24} />,
                title: 'Frontend Development',
                skills: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
                gradient: 'from-sky-400 to-blue-600',
              },
              {
                icon: <Layers size={24} />,
                title: 'Backend Development',
                skills: ['Node.js', 'Python', 'PostgreSQL', 'MongoDB', 'Redis'],
                gradient: 'from-indigo-400 to-violet-600',
              },
              {
                icon: <Zap size={24} />,
                title: 'Tools & Infrastructure',
                skills: ['Docker', 'AWS', 'Vercel', 'Firebase', 'Git'],
                gradient: 'from-cyan-400 to-teal-600',
              },
            ].map((category, i) => (
              <motion.div
                key={category.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card-dark p-6 group"
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all duration-300"
                  style={{ background: 'rgba(56,189,248,0.1)', color: '#38BDF8', boxShadow: '0 0 20px rgba(56,189,248,0.05)' }}>
                  {category.icon}
                </div>
                <h3 className="font-display font-semibold mb-4" style={{ color: '#E8F4FF' }}>{category.title}</h3>
                <div className="flex flex-wrap gap-2">
                  {category.skills.map((skill) => (
                    <span key={skill} className="badge-muted">{skill}</span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="py-32">
        <div className="container-main">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <p className="section-label mb-4">About Me</p>
              <h2 className="section-title mb-6">
                Passionate<br />Developer<span style={{ background: 'linear-gradient(135deg, #38BDF8, #6366F1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>.</span>
              </h2>
              <p className="font-body leading-relaxed mb-6" style={{ color: 'rgba(148,185,220,0.8)' }}>
                {about?.bio ?? "I'm a full-stack developer who loves building elegant solutions to complex problems. With a focus on performance, accessibility, and great user experiences."}
              </p>
              {about?.location && (
                <p className="font-mono text-sm mb-6" style={{ color: 'rgba(148,185,220,0.5)' }}>
                  📍 {about.location} · {about.availability}
                </p>
              )}
              <div className="flex gap-4">
                <Link href={`mailto:${about?.email}`} className="btn-primary">
                  <Mail size={16} /> Contact Me
                </Link>
                {about?.resumeUrl && (
                  <a href={about.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                    Download CV
                  </a>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="relative aspect-square max-w-sm mx-auto">
                {/* Glowing ring */}
                <div className="absolute inset-0 rounded-3xl rotate-6 opacity-40"
                  style={{ background: 'linear-gradient(135deg, rgba(56,189,248,0.2), rgba(99,102,241,0.2))', filter: 'blur(1px)' }} />
                <div className="absolute inset-0 rounded-3xl -rotate-3 opacity-20"
                  style={{ border: '1px solid rgba(56,189,248,0.4)' }} />
                <div className="absolute inset-0 rounded-3xl overflow-hidden"
                  style={{ background: '#0E1E3A', border: '1px solid rgba(56,189,248,0.15)' }}>
                  {about?.avatarUrl ? (
                    <Image
                      src={about.avatarUrl}
                      alt={about.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="font-display text-8xl font-bold" style={{ background: 'linear-gradient(135deg, #38BDF8, #6366F1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                        {about?.name?.[0] ?? 'D'}
                      </span>
                    </div>
                  )}
                </div>
                {/* Corner accent */}
                <div className="absolute -bottom-3 -right-3 w-16 h-16 rounded-xl"
                  style={{ background: 'linear-gradient(135deg, #38BDF8, #6366F1)', opacity: 0.3, filter: 'blur(8px)' }} />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="py-32" style={{ borderTop: '1px solid rgba(56,189,248,0.08)', background: 'rgba(14,30,58,0.3)' }}>
        <div className="container-main">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto"
          >
            <p className="section-label mb-4">Get In Touch</p>
            <h2 className="font-display mb-6" style={{ fontSize: 'clamp(2.5rem, 7vw, 5rem)', color: '#E8F4FF', lineHeight: 1.1 }}>
              Let&apos;s Work<br />
              <span style={{ background: 'linear-gradient(135deg, #38BDF8, #6366F1, #A78BFA)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Together.</span>
            </h2>
            <p className="font-body max-w-xl mx-auto mb-12" style={{ color: 'rgba(148,185,220,0.7)' }}>
              Have a project in mind? I&apos;d love to hear about it. Send me a message and let&apos;s create something great together.
            </p>
          </motion.div>

          <motion.form
            onSubmit={handleContactSubmit}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="max-w-2xl mx-auto space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs mb-2" style={{ color: 'rgba(148,185,220,0.5)' }}>
                  NAME <span style={{ color: '#38BDF8' }}>*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                  required
                  className="w-full px-4 py-3 rounded-xl font-body text-sm transition-colors focus:outline-none"
                  style={{
                    background: 'rgba(14,30,58,0.5)',
                    border: '1px solid rgba(56,189,248,0.15)',
                    color: '#E8F4FF',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = 'rgba(56,189,248,0.5)')}
                  onBlur={(e) => (e.target.style.borderColor = 'rgba(56,189,248,0.15)')}
                />
              </div>
              <div>
                <label className="block font-mono text-xs mb-2" style={{ color: 'rgba(148,185,220,0.5)' }}>
                  EMAIL <span style={{ color: '#38BDF8' }}>*</span>
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  required
                  className="w-full px-4 py-3 rounded-xl font-body text-sm transition-colors focus:outline-none"
                  style={{
                    background: 'rgba(14,30,58,0.5)',
                    border: '1px solid rgba(56,189,248,0.15)',
                    color: '#E8F4FF',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = 'rgba(56,189,248,0.5)')}
                  onBlur={(e) => (e.target.style.borderColor = 'rgba(56,189,248,0.15)')}
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs mb-2" style={{ color: 'rgba(148,185,220,0.5)' }}>
                SUBJECT
              </label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="What's this about?"
                className="w-full px-4 py-3 rounded-xl font-body text-sm transition-colors focus:outline-none"
                style={{
                  background: 'rgba(14,30,58,0.5)',
                  border: '1px solid rgba(56,189,248,0.15)',
                  color: '#E8F4FF',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'rgba(56,189,248,0.5)')}
                onBlur={(e) => (e.target.style.borderColor = 'rgba(56,189,248,0.15)')}
              />
            </div>

            <div>
              <label className="block font-mono text-xs mb-2" style={{ color: 'rgba(148,185,220,0.5)' }}>
                MESSAGE <span style={{ color: '#38BDF8' }}>*</span>
              </label>
              <textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell me about your project, idea, or just say hello..."
                rows={6}
                required
                className="w-full px-4 py-3 rounded-xl font-body text-sm transition-colors focus:outline-none resize-none"
                style={{
                  background: 'rgba(14,30,58,0.5)',
                  border: '1px solid rgba(56,189,248,0.15)',
                  color: '#E8F4FF',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'rgba(56,189,248,0.5)')}
                onBlur={(e) => (e.target.style.borderColor = 'rgba(56,189,248,0.15)')}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between pt-2">
              <p className="font-mono text-xs" style={{ color: 'rgba(148,185,220,0.4)' }}>
                Or email directly at{' '}
                <a
                  href={`mailto:${about?.email ?? 'hello@example.com'}`}
                  style={{ color: '#38BDF8' }}
                  className="hover:underline"
                >
                  {about?.email ?? 'hello@example.com'}
                </a>
              </p>
              <button
                type="submit"
                disabled={sending}
                className="btn-primary text-base px-8 py-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sending ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Sending...
                  </>
                ) : (
                  <>
                    <Send size={16} /> Send Message <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </motion.form>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid rgba(56,189,248,0.08)' }} className="py-8">
        <div className="container-main flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-mono text-xs" style={{ color: 'rgba(148,185,220,0.3)' }}>
            © {new Date().getFullYear()} {about?.name ?? 'Developer'}. All rights reserved.
          </p>
          <p className="font-mono text-xs" style={{ color: 'rgba(148,185,220,0.2)' }}>
            Built with Next.js · Firebase · Cloudinary
          </p>
        </div>
      </footer>
    </main>
  )
}
