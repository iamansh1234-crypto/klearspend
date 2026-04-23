'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface KlearCardProps {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
  onClick?: () => void;
}

export default function KlearCard({
  children,
  className = '',
  hoverable = true,
  onClick,
}: KlearCardProps) {
  return (
    <motion.div
      whileHover={hoverable ? { y: -4 } : {}}
      onClick={onClick}
      className={`klear-card ${hoverable ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </motion.div>
  );
}
