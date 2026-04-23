'use client';

import React, { useEffect } from 'react';

/**
 * useSessionSync
 * Listens for storage events (from other tabs) and reloads page if session changed
 */
export function useSessionSync() {
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (
        event.key === 'klear_user_session' ||
        event.key === 'onboardingCompleted'
      ) {
        window.location.reload();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);
}

/**
 * SessionSyncProvider Component
 */
export function SessionSyncProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useSessionSync();
  return <>{children}</>;
}