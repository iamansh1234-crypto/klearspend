/**
 * Authentication Status Display Component
 * Shows current auth state and user info (for debugging/testing)
 */

'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';

interface AuthStatusProps {
  showDebugInfo?: boolean;
}

export function AuthStatus({ showDebugInfo = false }: AuthStatusProps) {
  const { isAuthenticated, user, isLoading, hasCompletedOnboarding } = useAuth();
  const { data: session } = useSession();

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="space-y-3"
      >
        {/* Main Status */}
        <div className="flex items-center gap-2">
          <div
            className={`w-3 h-3 rounded-full ${
              isLoading ? 'bg-yellow-500' : isAuthenticated ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
          <span className="font-cascadia font-medium text-sm">
            {isLoading
              ? 'Checking session...'
              : isAuthenticated
                ? `Logged in as ${user?.name || user?.email}`
                : 'Not authenticated'}
          </span>
        </div>

        {/* Onboarding Status */}
        {isAuthenticated && (
          <div className="text-xs font-cascadia text-klear-dark opacity-60">
            Onboarding: {hasCompletedOnboarding ? '✓ Completed' : '✗ Pending'}
          </div>
        )}

        {/* Debug Info */}
        {showDebugInfo && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            className="overflow-hidden border-t border-klear-dark border-opacity-10 pt-3"
          >
            <div className="bg-klear-dark bg-opacity-5 p-3 rounded-lightning text-xs font-mono space-y-2">
              <div>
                <strong>Auth Status:</strong> {isAuthenticated ? 'Authenticated' : 'Unauthenticated'}
              </div>
              <div>
                <strong>User ID:</strong> {user?.id || 'N/A'}
              </div>
              <div>
                <strong>Email:</strong> {user?.email || 'N/A'}
              </div>
              <div>
                <strong>Session Valid:</strong> {session ? 'Yes' : 'No'}
              </div>
              <div>
                <strong>Loading:</strong> {isLoading ? 'Yes' : 'No'}
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
