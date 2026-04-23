/**
 * Authentication Hooks
 * Provides utilities for auth state management and checks
 */

'use client';

import { useCallback } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Check if route is public (no auth required)
 */
export function useIsPublicRoute(): boolean {
  const pathname = usePathname();

  const publicRoutes = [
    '/signin',
    '/signup',
    '/verify-email',
    '/onboarding',
    '/',
  ];

  return publicRoutes.some(route =>
    route === '/' ? pathname === route : pathname?.startsWith(route)
  );
}

/**
 * Check if route is protected (auth required)
 */
export function useIsProtectedRoute(): boolean {
  const pathname = usePathname();

  const protectedRoutes = ['/dashboard', '/profile', '/api'];

  return protectedRoutes.some(route => pathname?.startsWith(route));
}

/**
 * Get route category
 */
export function useRouteCategory(): 'public' | 'protected' | 'auth' | 'onboarding' {
  const pathname = usePathname();

  if (pathname === '/onboarding') return 'onboarding';
  if (pathname === '/signin' || pathname === '/signup' || pathname === '/verify-email') {
    return 'auth';
  }
  if (pathname?.startsWith('/dashboard') || pathname?.startsWith('/profile')) {
    return 'protected';
  }

  return 'public';
}

/**
 * Validate email format
 */
export function useEmailValidator() {
  return useCallback((email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }, []);
}

/**
 * Validate password strength
 */
export function usePasswordValidator() {
  return useCallback(
    (password: string): { isValid: boolean; strength: 'weak' | 'medium' | 'strong' } => {
      if (password.length < 8) {
        return { isValid: false, strength: 'weak' };
      }

      const hasUpperCase = /[A-Z]/.test(password);
      const hasLowerCase = /[a-z]/.test(password);
      const hasNumbers = /\d/.test(password);
      const hasSpecialChar = /[!@#$%^&*]/.test(password);

      const strengthCount = [hasUpperCase, hasLowerCase, hasNumbers, hasSpecialChar].filter(
        Boolean
      ).length;

      if (strengthCount <= 2) {
        return { isValid: true, strength: 'weak' };
      } else if (strengthCount === 3) {
        return { isValid: true, strength: 'medium' };
      } else {
        return { isValid: true, strength: 'strong' };
      }
    },
    []
  );
}
