import { withAuth } from 'next-auth/middleware';
import { NextRequest } from 'next/server';

export default withAuth(
  function middleware(req: NextRequest) {
    // Additional middleware logic can go here if needed
    return;
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Public routes - allow all users
        const publicRoutes = ['/signin', '/signup', '/verify-email', '/onboarding'];
        if (publicRoutes.some(route => req.nextUrl.pathname.startsWith(route))) {
          return true;
        }

        // Protected routes - require token
        const protectedRoutes = ['/dashboard', '/profile', '/connect-bank', '/settings'];
        if (protectedRoutes.some(route => req.nextUrl.pathname.startsWith(route))) {
          return !!token;
        }

        // Home page is public
        if (req.nextUrl.pathname === '/') {
          return true;
        }

        // Default: allow access
        return true;
      },
    },
    pages: {
      signIn: '/signin',
      error: '/signin',
    },
  }
);

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
