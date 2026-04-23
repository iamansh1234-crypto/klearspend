'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

interface KlearLoaderProps {
  text?: string;
  variant?: 'lightning' | 'pulse' | 'spinner';
  size?: 'sm' | 'md' | 'lg';
}

export default function KlearLoader({
  text = 'Loading...',
  variant = 'lightning',
  size = 'md',
}: KlearLoaderProps) {
  const sizes = {
    sm: 24,
    md: 40,
    lg: 60,
  };

  const containerClasses = {
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
  };

  if (variant === 'lightning') {
    return (
      <div className={`flex flex-col items-center justify-center ${containerClasses[size]}`}>
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 15, -15, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-klear-yellow"
        >
          <Zap size={sizes[size]} strokeWidth={2} />
        </motion.div>
        <p className="text-klear-dark font-cascadia font-semibold">{text}</p>
      </div>
    );
  }

  if (variant === 'pulse') {
    return (
      <div className={`flex flex-col items-center justify-center ${containerClasses[size]}`}>
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-16 h-16 rounded-full bg-linear-to-r from-klear-purple to-klear-yellow"
        />
        <p className="text-klear-dark font-cascadia font-semibold">{text}</p>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center ${containerClasses[size]}`}>
      <motion.div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -10, 0] }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: i * 0.1,
            }}
            className="w-3 h-3 rounded-full bg-klear-purple"
          />
        ))}
      </motion.div>
      <p className="text-klear-dark font-cascadia font-semibold">{text}</p>
    </div>
  );
}
