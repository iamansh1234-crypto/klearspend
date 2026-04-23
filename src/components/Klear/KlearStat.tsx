'use client';

import React from 'react';
import { motion } from 'framer-motion';
import KlearCard from './KlearCard';

interface KlearStatProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  accentColor?: 'purple' | 'yellow' | 'green' | 'red';
}

export default function KlearStat({
  label,
  value,
  icon,
  trend,
  trendValue,
  accentColor = 'purple',
}: KlearStatProps) {
  const accentColors = {
    purple: 'text-klear-purple',
    yellow: 'text-klear-yellow',
    green: 'text-green-500',
    red: 'text-red-500',
  };

  const trendColors = {
    up: 'text-green-500',
    down: 'text-red-500',
    neutral: 'text-klear-purple',
  };

  return (
    <KlearCard className="flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-cascadia text-klear-dark opacity-70 mb-2">{label}</p>
          <h3 className="text-3xl font-mortend font-bold text-klear-dark">{value}</h3>
        </div>
        {icon && (
          <motion.div
            animate={{ rotate: [0, 5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`${accentColors[accentColor]} text-2xl`}
          >
            {icon}
          </motion.div>
        )}
      </div>

      {trend && trendValue && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className={`text-sm font-cascadia font-semibold ${trendColors[trend]}`}
        >
          {trend === 'up' && '↑ '}
          {trend === 'down' && '↓ '}
          {trendValue}
        </motion.div>
      )}
    </KlearCard>
  );
}
