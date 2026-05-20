import { NextRequest } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'
import { verifyAuthToken, successResponse, errorResponse, unauthorizedResponse } from '@/lib/auth'
import { v4 as uuidv4 } from 'uuid'

const COLLECTION = 'messages'

export async function GET(request: NextRequest) {
  const auth = await verifyAuthToken(request)
  if (!auth.authenticated) return unauthorizedResponse(auth.error)

  try {
    const snapshot = await adminDb.collection(COLLECTION).orderBy('createdAt', 'desc').get()
    const messages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    return successResponse(messages)
  } catch (error) {
    console.error('GET /api/messages error:', error)
    return errorResponse('Failed to fetch messages')
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, subject, message } = body

    if (!name || !email || !message) {
      return errorResponse('Name, email, and message are required', 400)
    }

    const id = uuidv4()
    const doc = {
      id,
      name,
      email,
      subject: subject || 'No subject',
      message,
      read: false,
      starred: false,
      createdAt: new Date().toISOString(),
    }

    await adminDb.collection(COLLECTION).doc(id).set(doc)

    return successResponse(doc, 'Message sent successfully')
  } catch (error) {
    console.error('POST /api/messages error:', error)
    return errorResponse('Failed to send message')
  }
}
