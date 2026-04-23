'use client';

import React from 'react';
import { motion } from 'framer-motion';
import KlearCard from './KlearCard';

interface KlearProgressProps {
  label: string;
  value: number;
  max?: number;
  variant?: 'default' | 'success' | 'warning' | 'danger';
  showLabel?: boolean;
}

export default function KlearProgress({
  label,
  value,
  max = 100,
  variant = 'default',
  showLabel = true,
}: KlearProgressProps) {
  const percentage = (value / max) * 100;

  const variantColors = {
    default: 'from-klear-purple to-klear-purple-600',
    success: 'from-green-400 to-green-500',
    warning: 'from-yellow-400 to-orange-500',
    danger: 'from-red-400 to-red-500',
  };

  return (
    <KlearCard className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-cascadia text-klear-dark opacity-70">{label}</p>
        {showLabel && (
          <span className="text-sm font-cascadia font-bold text-klear-purple">
            {Math.round(percentage)}%
          </span>
        )}
      </div>

      <div className="w-full h-3 bg-klear-off-white rounded-full overflow-hidden border border-klear-purple border-opacity-20">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full bg-linear-to-r ${variantColors[variant]} rounded-full`}
        />
      </div>
    </KlearCard>
  );
}
