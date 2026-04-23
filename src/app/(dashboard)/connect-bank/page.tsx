'use client';
import React from 'react';
import { ConnectBankFlow } from '@/components/Bank';
import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function ConnectBankPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-klear-off-white via-klear-off-white to-klear-yellow bg-opacity-30">
        <div className="max-w-2xl mx-auto px-4 py-12">
          <ConnectBankFlow
            onCancel={() => window.history.back()}
            onSuccess={() => window.location.href = '/dashboard'}
          />
        </div>
      </div>
    </ProtectedRoute>
  );
}
