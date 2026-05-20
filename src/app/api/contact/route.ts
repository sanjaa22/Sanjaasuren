import { NextRequest } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'
import { successResponse, errorResponse } from '@/lib/auth'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, subject, message } = body

    if (!name || !email || !message) {
      return errorResponse('Name, email, and message are required', 400)
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return errorResponse('Invalid email address', 400)
    }

    const id = uuidv4()
    const doc = {
      id,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject?.trim() || 'No subject',
      message: message.trim(),
      read: false,
      starred: false,
      createdAt: new Date().toISOString(),
    }

    await adminDb.collection('messages').doc(id).set(doc)

    return successResponse(null, 'Message sent! I\'ll get back to you soon.')
  } catch (error) {
    console.error('POST /api/contact error:', error)
    return errorResponse('Failed to send message. Please try again.')
  }
}
