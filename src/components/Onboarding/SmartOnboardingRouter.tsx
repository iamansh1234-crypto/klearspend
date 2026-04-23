'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { OnboardingFlow } from '@/components/Onboarding';

/**
 * Smart Onboarding Router
 * 
 * This component handles the logic of showing onboarding to first-time users
 * Place this in your main layout or use it as a wrapper component
 * 
 * Features:
 * - Detects first-time users
 * - Shows onboarding only once
 * - Respects user's skip decision
 * - Tracks analytics
 * - Hides main content when onboarding is active
 */
export default function SmartOnboardingRouter() {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Don't show onboarding on auth pages
    if (pathname?.includes('/signin') || pathname?.includes('/signup') || pathname?.includes('/verify')) {
      setShowOnboarding(false);
      setIsLoading(false);
      return;
    }

    // Check onboarding status
    const hasCompletedOnboarding =
      localStorage.getItem('onboarding_completed') === 'true';
    const hasSkippedOnboarding =
      localStorage.getItem('skipped_onboarding') === 'true';
    const isNewUser = !hasCompletedOnboarding && !hasSkippedOnboarding;

    // Show onboarding only to new, unauthenticated users
    if (isNewUser && !session?.user && !pathname?.startsWith('/onboarding')) {
      setShowOnboarding(true);
    } else {
      setShowOnboarding(false);
    }

    setIsLoading(false);
  }, [session, pathname]);

  // Listen for onboarding completion
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (
        e.key === 'onboarding_completed' ||
        e.key === 'skipped_onboarding'
      ) {
        setShowOnboarding(false);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Hide body overflow when onboarding is showing
  useEffect(() => {
    if (showOnboarding) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      document.documentElement.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
      document.documentElement.style.overflow = 'unset';
    };
  }, [showOnboarding]);

  if (isLoading) {
    return null; // or return a loading spinner
  }

  if (showOnboarding) {
    return <OnboardingFlow />;
  }

  return null;
}

/**
 * Example usage in your layout.tsx:
 * 
 * import SmartOnboardingRouter from '@/components/Onboarding/SmartOnboardingRouter';
 * 
 * export default function RootLayout({
 *   children,
 * }: {
 *   children: React.ReactNode;
 * }) {
 *   return (
 *     <html>
 *       <body>
 *         <SmartOnboardingRouter />
 *         {children}
 *       </body>
 *     </html>
 *   );
 * }
 */
