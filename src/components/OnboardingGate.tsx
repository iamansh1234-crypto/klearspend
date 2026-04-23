'use client';

import React, { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { KlearLoader } from '@/components/Klear';

interface OnboardingGateProps {
  children: React.ReactNode;
}

export function OnboardingGate({ children }: OnboardingGateProps) {
  const { isAuthenticated, hasCompletedOnboarding, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;

    // If not authenticated and not on public routes, don't process
    if (!isAuthenticated && pathname !== '/onboarding' && pathname !== '/signin' && pathname !== '/signup' && pathname !== '/verify-email') {
      return;
    }

    // If authenticated, no onboarding gate needed
    if (isAuthenticated) {
      return;
    }

    // If on public routes like signin/signup/verify-email, allow access
    if (pathname === '/signin' || pathname === '/signup' || pathname === '/verify-email') {
      return;
    }

    // For onboarding route, allow access
    if (pathname === '/onboarding') {
      return;
    }
  }, [isAuthenticated, hasCompletedOnboarding, isLoading, pathname, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-klear-off-white to-klear-off-white">
        <KlearLoader />
      </div>
    );
  }

  return <>{children}</>;
}
