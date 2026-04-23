'use client';

import Header from '@/components/Header';
import Providers from '@/components/Providers';
import { SmartOnboardingRouter } from '@/components/Onboarding';
import { OnboardingGate } from '@/components/OnboardingGate';

interface ClientLayoutProps {
  children: React.ReactNode;
}

export function ClientLayout({ children }: ClientLayoutProps) {
  return (
    <Providers>
      <OnboardingGate>
        <SmartOnboardingRouter />
        <Header />
        <main className="min-h-screen">{children}</main>
      </OnboardingGate>
    </Providers>
  );
}
