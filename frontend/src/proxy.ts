import { NextResponse } from 'next/server'

export function proxy(request) {
  const token = request.cookies.get('token')?.value
  const role = request.cookies.get('role')?.value
  const { pathname } = request.nextUrl

  // 1. Lock down Dealer portal views
  if (pathname.startsWith('/dealer')) {
    if (!token || role !== 'dealer') {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  // 2. Lock down Consumer portal views
  if (pathname.startsWith('/consumer')) {
    if (!token || role !== 'consumer') {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  // 3. Prevent logged-in users from accessing login again
  if (pathname.startsWith('/login')) {
    if (token && role === 'dealer') {
      return NextResponse.redirect(new URL('/dealer/dashboard', request.url))
    }
    if (token && role === 'consumer') {
      return NextResponse.redirect(new URL('/consumer/browse', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dealer/:path*', '/consumer/:path*', '/login'],
}
