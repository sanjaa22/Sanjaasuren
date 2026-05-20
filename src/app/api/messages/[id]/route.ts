import { NextRequest } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'
import { verifyAuthToken, successResponse, errorResponse, unauthorizedResponse } from '@/lib/auth'

const COLLECTION = 'messages'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await verifyAuthToken(request)
  if (!auth.authenticated) return unauthorizedResponse(auth.error)

  try {
    const body = await request.json()
    await adminDb.collection(COLLECTION).doc(params.id).update(body)
    return successResponse(null, 'Message updated')
  } catch (error) {
    console.error('PATCH /api/messages/[id] error:', error)
    return errorResponse('Failed to update message')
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
    return successResponse(null, 'Message deleted')
  } catch (error) {
    console.error('DELETE /api/messages/[id] error:', error)
    return errorResponse('Failed to delete message')
  }
}
