import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAuth = !!token
    const { pathname } = req.nextUrl

    // Si está en página de login y ya está autenticado, redirigir según rol
    if (pathname === '/login') {
      if (isAuth) {
        if (token?.role === 'ADMIN') {
          return NextResponse.redirect(new URL('/admin', req.url))
        } else if (token?.role === 'EMPRESA') {
          return NextResponse.redirect(new URL('/empresa', req.url))
        } else if (token?.role === 'EMPLEADO') {
          return NextResponse.redirect(new URL('/empleado', req.url))
        }
        return NextResponse.redirect(new URL('/', req.url))
      }
      return null
    }

    // Si no está autenticado y no está en página de login, redirigir a login
    if (!isAuth) {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    // Proteger rutas específicas por rol
    if (pathname.startsWith('/admin') && token?.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/unauthorized', req.url))
    }

    if (pathname.startsWith('/empresa') && token?.role !== 'EMPRESA') {
      return NextResponse.redirect(new URL('/unauthorized', req.url))
    }

    if (pathname.startsWith('/empleado') && token?.role !== 'EMPLEADO') {
      return NextResponse.redirect(new URL('/unauthorized', req.url))
    }

    return null
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl
        
        // Permitir acceso a páginas públicas
        const isPublicPage = pathname.startsWith('/api/auth') ||
                           pathname.startsWith('/unauthorized') ||
                           pathname.startsWith('/_next') ||
                           pathname.startsWith('/favicon.ico') ||
                           pathname === '/login'
        
        return isPublicPage || !!token
      },
    },
  }
)

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
