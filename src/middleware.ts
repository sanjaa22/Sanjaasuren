import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow login page and public routes
  if (
    pathname === '/admin/login' ||
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname === '/'
  ) {
    return NextResponse.next()
  }

  // For admin routes, we rely on client-side auth check (Firebase token)
  // The actual verification happens in API routes and admin layout
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
