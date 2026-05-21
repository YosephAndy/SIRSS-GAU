import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

type TokenWithRole = {
  role?: string
  user?: {
    role?: string
  }
}

export default withAuth(
  function middleware(req) {
    const token = req.nextauth?.token as TokenWithRole | undefined
    const pathname = req.nextUrl.pathname
    const rawRole = token?.role || token?.user?.role
    const userRole = rawRole?.toUpperCase()

    if (pathname.startsWith('/admin') && userRole !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    if (pathname.startsWith('/driver') && userRole !== 'DRIVER' && userRole !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    if (pathname.startsWith('/citizen') && userRole !== 'CITIZEN' && userRole !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    return NextResponse.next()
  },
  {
    pages: {
      signIn: '/login',
    },
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: [
    '/admin/:path*',
    '/driver/:path*',
    '/citizen/:path*',
    '/api/protected/:path*',
  ],
}
