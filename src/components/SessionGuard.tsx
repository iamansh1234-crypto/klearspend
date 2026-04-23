'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { KlearLoader } from '@/components/Klear';

interface SessionGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * SessionGuard: Wraps components to ensure auth is loaded
 * Shows loader during auth check, renders children when loaded
 */
export function SessionGuard({ 
  children, 
  fallback = null 
}: SessionGuardProps) {
  const { isLoading } = useAuth();

  if (isLoading) {
    return fallback ?? (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-klear-off-white to-klear-off-white">
        <KlearLoader />
      </div>
    );
  }

  return <>{children}</>;
}
