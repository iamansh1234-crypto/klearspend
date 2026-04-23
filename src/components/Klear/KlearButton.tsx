'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

interface KlearButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
  showLightning?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
}

export default function KlearButton({
  variant = 'primary',
  size = 'md',
  children,
  onClick,
  disabled = false,
  fullWidth = false,
  showLightning = false,
  className = '',
  type = 'button',
}: KlearButtonProps) {
  const baseClasses = 'klear-btn-base font-cascadia font-semibold transition-all duration-300';

  const variantClasses = {
    primary: 'klear-btn-primary',
    secondary: 'klear-btn-secondary',
    outline: 'klear-btn-outline',
    ghost: 'bg-transparent text-klear-purple hover:bg-klear-off-white border-2 border-transparent',
  };

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm rounded-lg',
    md: 'px-6 py-3 text-base rounded-lightning',
    lg: 'px-8 py-4 text-lg rounded-lightning',
  };

  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';

  const fullWidthClass = fullWidth ? 'w-full' : '';

  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${disabledClasses} ${fullWidthClass} ${className} flex items-center justify-center gap-2`}
    >
      {showLightning && (
        <motion.div
          animate={{ rotate: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <Zap size={18} />
        </motion.div>
      )}
      {children}
    </motion.button>
  );
}
