'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { KlearLoader } from '@/components/Klear';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-klear-off-white to-klear-off-white">
        <KlearLoader />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // AuthContext will handle redirect
  }

  return <>{children}</>;
}
