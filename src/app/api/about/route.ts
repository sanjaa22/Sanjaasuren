import { NextRequest } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'
import { verifyAuthToken, successResponse, errorResponse, unauthorizedResponse } from '@/lib/auth'

const DOC_ID = 'main'
const COLLECTION = 'about'

export async function GET() {
  try {
    const doc = await adminDb.collection(COLLECTION).doc(DOC_ID).get()
    if (!doc.exists) {
      return successResponse(null)
    }
    return successResponse({ id: doc.id, ...doc.data() })
  } catch (error) {
    console.error('GET /api/about error:', error)
    return errorResponse('Failed to fetch about data')
  }
}

export async function PUT(request: NextRequest) {
  const auth = await verifyAuthToken(request)
  if (!auth.authenticated) return unauthorizedResponse(auth.error)

  try {
    const body = await request.json()
    const data = {
      ...body,
      updatedAt: new Date().toISOString(),
    }
    delete data.id

    await adminDb.collection(COLLECTION).doc(DOC_ID).set(data, { merge: true })

    return successResponse(data, 'About page updated')
  } catch (error) {
    console.error('PUT /api/about error:', error)
    return errorResponse('Failed to update about data')
  }
}
