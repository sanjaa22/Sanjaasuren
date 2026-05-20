import { NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'
import { verifyAuthToken, successResponse, errorResponse, unauthorizedResponse } from '@/lib/auth'
import { Project } from '@/types'
import { v4 as uuidv4 } from 'uuid'

const COLLECTION = 'projects'

// GET /api/projects
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const featured = searchParams.get('featured')
    const status = searchParams.get('status')

    let query = adminDb.collection(COLLECTION) as FirebaseFirestore.Query

    if (status) {
      query = query.where('status', '==', status)
    }
    if (featured === 'true') {
      query = query.where('featured', '==', true)
    }

    query = query.orderBy('order', 'asc').orderBy('createdAt', 'desc')

    const snapshot = await query.get()
    const projects = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Project[]

    return successResponse(projects)
  } catch (error) {
    console.error('GET /api/projects error:', error)
    return errorResponse('Failed to fetch projects')
  }
}

// POST /api/projects
export async function POST(request: NextRequest) {
  const auth = await verifyAuthToken(request)
  if (!auth.authenticated) return unauthorizedResponse(auth.error)

  try {
    const body = await request.json()
    const now = new Date().toISOString()
    const id = uuidv4()

    const project: Project = {
      id,
      title: body.title,
      slug: body.slug || body.title.toLowerCase().replace(/\s+/g, '-'),
      description: body.description,
      longDescription: body.longDescription || '',
      tags: body.tags || [],
      techStack: body.techStack || [],
      imageUrl: body.imageUrl || '',
      images: body.images || [],
      liveUrl: body.liveUrl || '',
      githubUrl: body.githubUrl || '',
      featured: body.featured ?? false,
      status: body.status || 'draft',
      category: body.category || 'Web App',
      order: body.order ?? 0,
      createdAt: now,
      updatedAt: now,
    }

    await adminDb.collection(COLLECTION).doc(id).set(project)

    return successResponse(project, 'Project created successfully')
  } catch (error) {
    console.error('POST /api/projects error:', error)
    return errorResponse('Failed to create project')
  }
}
