import { NextRequest } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'
import { verifyAuthToken, successResponse, errorResponse, unauthorizedResponse } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const auth = await verifyAuthToken(request)
  if (!auth.authenticated) return unauthorizedResponse(auth.error)

  try {
    const [projectsSnap, messagesSnap] = await Promise.all([
      adminDb.collection('projects').get(),
      adminDb.collection('messages').get(),
    ])

    const projects = projectsSnap.docs.map(d => d.data())
    const messages = messagesSnap.docs.map(d => d.data())

    const recentProjects = projects
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5)
      .map(p => ({ id: p.id, title: p.title, status: p.status, updatedAt: p.updatedAt }))

    const stats = {
      totalProjects: projects.length,
      publishedProjects: projects.filter(p => p.status === 'published').length,
      totalMessages: messages.length,
      unreadMessages: messages.filter(m => !m.read).length,
      totalMedia: 0, // Would require Cloudinary API call
      recentProjects,
    }

    return successResponse(stats)
  } catch (error) {
    console.error('GET /api/admin/stats error:', error)
    return errorResponse('Failed to fetch stats')
  }
}
