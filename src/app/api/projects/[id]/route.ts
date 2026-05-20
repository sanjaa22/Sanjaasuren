import { NextRequest } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'
import { verifyAuthToken, successResponse, errorResponse, unauthorizedResponse } from '@/lib/auth'

const COLLECTION = 'projects'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    // Try by ID first, then by slug
    const docRef = await adminDb.collection(COLLECTION).doc(id).get()
    if (docRef.exists) {
      return successResponse({ id: docRef.id, ...docRef.data() })
    }

    // Try slug
    const slugQuery = await adminDb.collection(COLLECTION).where('slug', '==', id).limit(1).get()
    if (!slugQuery.empty) {
      const doc = slugQuery.docs[0]
      return successResponse({ id: doc.id, ...doc.data() })
    }

    return errorResponse('Project not found', 404)
  } catch (error) {
    console.error('GET /api/projects/[id] error:', error)
    return errorResponse('Failed to fetch project')
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await verifyAuthToken(request)
  if (!auth.authenticated) return unauthorizedResponse(auth.error)

  try {
    const body = await request.json()
    const updates = { ...body, updatedAt: new Date().toISOString() }
    delete updates.id // Don't overwrite ID

    await adminDb.collection(COLLECTION).doc(params.id).update(updates)
    const updated = await adminDb.collection(COLLECTION).doc(params.id).get()

    return successResponse({ id: updated.id, ...updated.data() }, 'Project updated')
  } catch (error) {
    console.error('PUT /api/projects/[id] error:', error)
    return errorResponse('Failed to update project')
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await verifyAuthToken(request)
  if (!auth.authenticated) return unauthorizedResponse(auth.error)

  try {
    const body = await request.json()
    await adminDb.collection(COLLECTION).doc(params.id).update({
      ...body,
      updatedAt: new Date().toISOString(),
    })

    return successResponse(null, 'Project patched')
  } catch (error) {
    console.error('PATCH /api/projects/[id] error:', error)
    return errorResponse('Failed to patch project')
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await verifyAuthToken(request)
  if (!auth.authenticated) return unauthorizedResponse(auth.error)

  try {
    await adminDb.collection(COLLECTION).doc(params.id).delete()
    return successResponse(null, 'Project deleted')
  } catch (error) {
    console.error('DELETE /api/projects/[id] error:', error)
    return errorResponse('Failed to delete project')
  }
}
