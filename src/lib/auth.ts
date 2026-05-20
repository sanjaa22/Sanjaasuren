import { NextRequest, NextResponse } from 'next/server'
import { adminAuth } from './firebase-admin'

export async function verifyAuthToken(request: NextRequest) {
  const authHeader = request.headers.get('Authorization')
  
  if (!authHeader?.startsWith('Bearer ')) {
    return { authenticated: false, error: 'No token provided' }
  }

  const token = authHeader.split('Bearer ')[1]

  try {
    const decodedToken = await adminAuth.verifyIdToken(token)
    
    // Check if user is the admin
    const adminEmail = process.env.ADMIN_EMAIL
    if (adminEmail && decodedToken.email !== adminEmail) {
      return { authenticated: false, error: 'Unauthorized: Not an admin' }
    }

    return { authenticated: true, uid: decodedToken.uid, email: decodedToken.email }
  } catch {
    return { authenticated: false, error: 'Invalid token' }
  }
}

export function unauthorizedResponse(message = 'Unauthorized') {
  return NextResponse.json({ success: false, error: message }, { status: 401 })
}

export function errorResponse(message: string, status = 500) {
  return NextResponse.json({ success: false, error: message }, { status })
}

export function successResponse<T>(data: T, message?: string) {
  return NextResponse.json({ success: true, data, message })
}
