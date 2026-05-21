import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

/**
 * Middleware to protect dashboard routes.
 * - Redirects unauthenticated users to `/login` with a callbackUrl.
 * - Prevents users with role `CITIZEN` from accessing `/dashboard` subroutes.
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Only run on /dashboard and its subpaths
  if (!pathname.startsWith('/dashboard')) return NextResponse.next()

  // Try to get next-auth token (works in edge middleware)
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })

  // If no session/token, redirect to login with callbackUrl
  if (!token) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('callbackUrl', req.nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }

  // token may contain role directly (depending on your JWT callback)
  const role = (token as any).role || (token as any).user?.role

  // Block citizens from accessing dashboard admin areas
  if (role === 'CITIZEN') {
    const redirectUrl = new URL('/', req.url)
    return NextResponse.redirect(redirectUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*'],
}
