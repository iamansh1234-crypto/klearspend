'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { OnboardingFlow } from '@/components/Onboarding';

/**
 * OnboardingPageWithDetection
 * 
 * Shows onboarding flow only to first-time users
 * Uses localStorage to track if user has completed onboarding
 * 
 * Usage:
 * - Import this component instead of directly using OnboardingFlow
 * - It handles first-time user detection automatically
 */
export default function OnboardingPageWithDetection() {
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    // Check if user is already authenticated
    if (session?.user) {
      // If user is logged in and visits onboarding, redirect to dashboard
      const hasCompletedOnboarding = localStorage.getItem('onboarding_completed');
      if (!hasCompletedOnboarding) {
        localStorage.setItem('onboarding_completed', 'true');
      }
      router.push('/dashboard');
      return;
    }

    // Mark onboarding as viewed (for analytics)
    const onboardingViews = JSON.parse(
      localStorage.getItem('onboarding_views') || '0'
    );
    localStorage.setItem('onboarding_views', String(onboardingViews + 1));
  }, [session, router]);

  // Track users who skip onboarding
  useEffect(() => {
    const trackSkip = () => {
      const skippedOnboarding = localStorage.getItem('skipped_onboarding');
      if (!skippedOnboarding) {
        localStorage.setItem('skipped_onboarding', 'true');
        // Send analytics event
        console.log('User skipped onboarding');
      }
    };

    window.addEventListener('beforeunload', trackSkip);
    return () => window.removeEventListener('beforeunload', trackSkip);
  }, []);

  return <OnboardingFlow />;
}

/**
 * Helper function to check if user should see onboarding
 * Use this in your middleware or main layout
 */
export function shouldShowOnboarding(): boolean {
  if (typeof window === 'undefined') return false;
  
  const hasCompleted = localStorage.getItem('onboarding_completed');
  return !hasCompleted;
}

/**
 * Helper function to mark onboarding as completed
 * Call this after user creates account or completes signup
 */
export function markOnboardingAsCompleted(): void {
  localStorage.setItem('onboarding_completed', 'true');
}

/**
 * Helper function to reset onboarding (for testing)
 * Call this to show onboarding again
 */
export function resetOnboarding(): void {
  localStorage.removeItem('onboarding_completed');
  localStorage.removeItem('onboarding_views');
  localStorage.removeItem('skipped_onboarding');
}

/**
 * Get onboarding analytics
 */
export function getOnboardingAnalytics() {
  const views = JSON.parse(localStorage.getItem('onboarding_views') || '0');
  const completed = localStorage.getItem('onboarding_completed') === 'true';
  const skipped = localStorage.getItem('skipped_onboarding') === 'true';

  return {
    views,
    completed,
    skipped,
  };
}
