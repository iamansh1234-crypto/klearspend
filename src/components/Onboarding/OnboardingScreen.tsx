'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface OnboardingScreenProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  gradient: string;
  index: number;
}

const gradientMap: { [key: string]: string } = {
  'bg-gradient-to-br from-blue-600 via-cyan-500 to-purple-600': 'linear-gradient(to bottom right, rgb(37, 99, 235), rgb(34, 211, 238), rgb(147, 51, 234))',
  'bg-gradient-to-br from-purple-600 via-pink-500 to-red-500': 'linear-gradient(to bottom right, rgb(147, 51, 234), rgb(236, 72, 153), rgb(239, 68, 68))',
  'bg-gradient-to-br from-emerald-500 via-teal-500 to-blue-600': 'linear-gradient(to bottom right, rgb(16, 185, 129), rgb(20, 184, 166), rgb(37, 99, 235))',
  'bg-gradient-to-br from-orange-500 via-yellow-500 to-red-500': 'linear-gradient(to bottom right, rgb(249, 115, 22), rgb(234, 179, 8), rgb(239, 68, 68))',
  'bg-gradient-to-br from-indigo-600 via-purple-500 to-pink-500': 'linear-gradient(to bottom right, rgb(79, 70, 229), rgb(168, 85, 247), rgb(236, 72, 153))',
};

export default function OnboardingScreen({
  title,
  subtitle,
  icon,
  gradient,
  index,
}: OnboardingScreenProps) {
  const gradientStyle = gradientMap[gradient] || gradientMap['bg-gradient-to-br from-blue-600 via-cyan-500 to-purple-600'];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: 'easeInOut' }}
      style={{ background: gradientStyle }}
      className="w-full h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden"
    >
      {/* Animated background elements */}
      <motion.div
        animate={{ y: [0, -30, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-20 right-10 opacity-10"
      >
        <div className="w-64 h-64 rounded-full bg-white blur-3xl"></div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 30, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        className="absolute bottom-20 left-10 opacity-10"
      >
        <div className="w-72 h-72 rounded-full bg-white blur-3xl"></div>
      </motion.div>

      {/* Icon Section */}
      <motion.div
        initial={{ scale: 0, rotateZ: -180, opacity: 0 }}
        animate={{ scale: 1, rotateZ: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 150, damping: 20, delay: 0.15 }}
        className="mb-12 relative z-10"
      >
        <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-2xl overflow-hidden">
          {typeof icon === 'string' ? (
            <div className="text-6xl sm:text-7xl">{icon}</div>
          ) : (
            <div className="w-full h-full flex items-center justify-center">{icon}</div>
          )}
        </div>
      </motion.div>

      {/* Content Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.25 }}
        className="text-center max-w-md relative z-10"
      >
        <motion.h1 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.3 }}
          className="text-4xl sm:text-5xl font-bold text-white mb-4 leading-tight"
        >
          {title}
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.4 }}
          className="text-lg sm:text-xl text-white/80 font-medium leading-relaxed"
        >
          {subtitle}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
