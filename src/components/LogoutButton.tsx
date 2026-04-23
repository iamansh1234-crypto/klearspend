'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { LogOut } from 'lucide-react';
import { motion } from 'framer-motion';

interface LogoutButtonProps {
  className?: string;
  variant?: 'button' | 'text';
}

export function LogoutButton({ className = '', variant = 'button' }: LogoutButtonProps) {
  const { logout, isLoading } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
      setIsLoggingOut(false);
    }
  };

  if (variant === 'text') {
    return (
      <button
        onClick={handleLogout}
        disabled={isLoading || isLoggingOut}
        className={`flex items-center gap-2 text-klear-dark opacity-70 hover:opacity-100 transition-opacity disabled:opacity-50 ${className}`}
      >
        <LogOut size={18} />
        <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
      </button>
    );
  }

  return (
    <motion.button
      onClick={handleLogout}
      disabled={isLoading || isLoggingOut}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`px-4 py-2 rounded-lightning bg-red-100 text-red-700 font-cascadia text-sm font-medium hover:bg-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 ${className}`}
    >
      <LogOut size={16} />
      <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
    </motion.button>
  );
}
