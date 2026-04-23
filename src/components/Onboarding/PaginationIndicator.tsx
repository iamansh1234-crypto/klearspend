'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface PaginationIndicatorProps {
  currentIndex: number;
  totalSlides: number;
}

export default function PaginationIndicator({
  currentIndex,
  totalSlides,
}: PaginationIndicatorProps) {
  return (
    <div className="flex items-center gap-2 justify-center py-4">
      {Array.from({ length: totalSlides }).map((_, index) => (
        <motion.button
          key={index}
          onClick={() => {}}
          className="relative"
          initial={false}
        >
          <motion.div
            animate={{
              width: currentIndex === index ? 32 : 8,
              backgroundColor:
                currentIndex === index ? '#ffffff' : 'rgba(255, 255, 255, 0.3)',
            }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            className="h-2 rounded-full"
          />
        </motion.button>
      ))}
    </div>
  );
}
