'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  hasCompletedOnboarding: boolean;
  completeOnboarding: () => void;
  logout: () => Promise<void>;
  user: {
    id?: string;
    email?: string;
    name?: string;
  } | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // Only run on client side
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Check onboarding status from localStorage
  useEffect(() => {
    if (!isHydrated) return;

    const onboardingCompleted = localStorage.getItem('onboardingCompleted') === 'true';
    setHasCompletedOnboarding(onboardingCompleted);
  }, [isHydrated]);

  // Handle routing based on auth state
  useEffect(() => {
    if (!isHydrated || status === 'loading') return;

    const isLoggedIn = status === 'authenticated';
    const isOnPublicRoute =
      pathname === '/signin' ||
      pathname === '/signup' ||
      pathname === '/verify-email' ||
      pathname === '/onboarding' ||
      pathname === '/';

    const isProtectedRoute =
      pathname?.startsWith('/dashboard') ||
      pathname?.startsWith('/profile') ||
      pathname?.startsWith('/api/');

    // User is logged in
    if (isLoggedIn) {
      // Redirect from login pages to dashboard
      if (
        pathname === '/signin' ||
        pathname === '/signup' ||
        pathname === '/verify-email' ||
        pathname === '/'
      ) {
        router.push('/dashboard');
      }
    } else {
      // User is NOT logged in
      // Protect dashboard/profile routes
      if (isProtectedRoute) {
        router.push('/signin');
      }
    }
  }, [status, pathname, isHydrated, router]);

  const completeOnboarding = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('onboardingCompleted', 'true');
      setHasCompletedOnboarding(true);
    }
  };

  const logout = async () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('onboardingCompleted');
      localStorage.removeItem('user');
    }
    await signOut({ redirect: true, callbackUrl: '/signin' });
  };

  const value: AuthContextType = {
    isAuthenticated: status === 'authenticated',
    isLoading: status === 'loading' || !isHydrated,
    hasCompletedOnboarding,
    completeOnboarding,
    logout,
    user: session?.user
      ? {
          id: session.user.id,
          email: session.user.email,
          name: session.user.name,
        }
      : null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
