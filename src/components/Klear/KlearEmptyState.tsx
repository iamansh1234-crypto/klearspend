'use client';

import React from 'react';
import { motion } from 'framer-motion';
import KlearButton from './KlearButton';

interface KlearEmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  cta?: {
    text: string;
    onClick: () => void;
  };
  variant?: 'default' | 'error';
}

export default function KlearEmptyState({
  icon,
  title,
  description,
  cta,
  variant = 'default',
}: KlearEmptyStateProps) {
  const bgGradient =
    variant === 'error'
      ? 'from-red-100 to-orange-100'
      : 'from-klear-off-white to-klear-off-white';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col items-center justify-center py-16 px-4 bg-linear-to-b ${bgGradient} rounded-lightning border-2 border-klear-purple border-opacity-20`}
    >
      {icon && (
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="mb-6 text-5xl opacity-40"
        >
          {icon}
        </motion.div>
      )}

      <h3 className="text-2xl font-mortend font-bold text-klear-dark mb-2 text-center">
        {title}
      </h3>

      <p className="text-klear-dark opacity-70 font-cascadia max-w-md text-center mb-6">
        {description}
      </p>

      {cta && (
        <KlearButton
          variant="primary"
          onClick={cta.onClick}
        >
          {cta.text}
        </KlearButton>
      )}
    </motion.div>
  );
}
