'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import OnboardingScreen from './OnboardingScreen';
import PaginationIndicator from './PaginationIndicator';

const onboardingSlides = [
  {
    title: 'Welcome to Klear Spend',
    subtitle: 'Track, save and grow your money smarter',
    icon: <img src="/images/klearlog.png" alt="Klear Spend" className="w-24 h-24 sm:w-32 sm:h-32 object-contain" />,
    gradient: 'bg-gradient-to-br from-blue-600 via-cyan-500 to-purple-600',
  },
  {
    title: 'Smart Expense Tracking',
    subtitle: 'Automatically categorize and monitor your spending',
    icon: '📊',
    gradient: 'bg-gradient-to-br from-purple-600 via-pink-500 to-red-500',
  },
  {
    title: 'Invest & Grow',
    subtitle: 'Discover better ways to grow your money instead of wasting it',
    icon: '📈',
    gradient: 'bg-gradient-to-br from-emerald-500 via-teal-500 to-blue-600',
  },
  {
    title: 'Stay in Control',
    subtitle: 'Set limits, get alerts and stay financially disciplined',
    icon: '🎯',
    gradient: 'bg-gradient-to-br from-orange-500 via-yellow-500 to-red-500',
  },
  {
    title: 'Ready to Start?',
    subtitle: 'Join thousands of smart spenders',
    icon: '🚀',
    gradient: 'bg-gradient-to-br from-indigo-600 via-purple-500 to-pink-500',
  },
];

const gradientCSSMap: { [key: string]: string } = {
  'bg-gradient-to-br from-blue-600 via-cyan-500 to-purple-600': 'linear-gradient(to bottom right, rgb(37, 99, 235), rgb(34, 211, 238), rgb(147, 51, 234))',
  'bg-gradient-to-br from-purple-600 via-pink-500 to-red-500': 'linear-gradient(to bottom right, rgb(147, 51, 234), rgb(236, 72, 153), rgb(239, 68, 68))',
  'bg-gradient-to-br from-emerald-500 via-teal-500 to-blue-600': 'linear-gradient(to bottom right, rgb(16, 185, 129), rgb(20, 184, 166), rgb(37, 99, 235))',
  'bg-gradient-to-br from-orange-500 via-yellow-500 to-red-500': 'linear-gradient(to bottom right, rgb(249, 115, 22), rgb(234, 179, 8), rgb(239, 68, 68))',
  'bg-gradient-to-br from-indigo-600 via-purple-500 to-pink-500': 'linear-gradient(to bottom right, rgb(79, 70, 229), rgb(168, 85, 247), rgb(236, 72, 153))',
};

export default function OnboardingFlow() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.9,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.9,
    }),
  };

  const paginate = (newDirection: number) => {
    setDirection(newDirection);
    setCurrentIndex((prev) => {
      const newIndex = prev + newDirection;
      return newIndex < 0 || newIndex >= onboardingSlides.length ? prev : newIndex;
    });
  };

  const handleSkip = () => {
    // Skip to last screen or go directly to signup
    localStorage.setItem('skipped_onboarding', 'true');
    router.push('/signup');
  };

  const handleSignIn = () => {
    localStorage.setItem('onboarding_completed', 'true');
    router.push('/signin');
  };

  const handleCreateAccount = () => {
    localStorage.setItem('onboarding_completed', 'true');
    router.push('/signup');
  };

  const isLastSlide = currentIndex === onboardingSlides.length - 1;

  useEffect(() => {
    let touchStartX = 0;
    let touchEndX = 0;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') paginate(-1);
      if (e.key === 'ArrowRight') paginate(1);
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartX = e.changedTouches[0].screenX;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    };

    const handleSwipe = () => {
      const swipeThreshold = 50;
      const diff = touchStartX - touchEndX;

      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          // Swiped left - go to next
          paginate(1);
        } else {
          // Swiped right - go to previous
          paginate(-1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    if (containerRef.current) {
      containerRef.current.addEventListener('touchstart', handleTouchStart, false);
      containerRef.current.addEventListener('touchend', handleTouchEnd, false);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (containerRef.current) {
        containerRef.current.removeEventListener('touchstart', handleTouchStart, false);
        containerRef.current.removeEventListener('touchend', handleTouchEnd, false);
      }
    };
  }, [currentIndex]);

  return (
    <div className="fixed inset-0 w-screen h-screen bg-black z-[9999] overflow-hidden">
      {/* Skip Button */}
      <button
        onClick={handleSkip}
        className="absolute top-6 right-6 z-50 px-6 py-2.5 rounded-lg bg-white/10 backdrop-blur-md border border-white/20 text-white font-medium text-sm hover:bg-white/20 hover:border-white/40 active:scale-95 transition-all duration-300 flex items-center gap-2"
      >
        <span>Skip</span>
        <ChevronRight size={16} className="opacity-60" />
      </button>

      {/* Slides Container */}
      <div 
        ref={containerRef} 
        className="relative w-full h-full overflow-hidden"
        style={{ background: gradientCSSMap[onboardingSlides[currentIndex].gradient] }}
      >
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: 'spring', stiffness: 200, damping: 30, mass: 1 },
              opacity: { duration: 0.4, delay: 0.05 },
              scale: { type: 'spring', stiffness: 200, damping: 30 },
            }}
            className="absolute inset-0 will-change-transform"
          >
            <OnboardingScreen
              title={onboardingSlides[currentIndex].title}
              subtitle={onboardingSlides[currentIndex].subtitle}
              icon={onboardingSlides[currentIndex].icon}
              gradient={onboardingSlides[currentIndex].gradient}
              index={currentIndex}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent pt-8 pb-8 px-6 z-40">
        {/* Pagination Dots */}
        <PaginationIndicator
          currentIndex={currentIndex}
          totalSlides={onboardingSlides.length}
        />

        {/* Action Buttons */}
        <div className="flex gap-4 mt-8 max-w-md mx-auto">
          {isLastSlide ? (
            <>
              {/* Sign In Button */}
              <button
                onClick={handleSignIn}
                className="flex-1 py-4 rounded-2xl bg-white/10 border-2 border-white text-white font-bold text-lg backdrop-blur-md hover:bg-white/20 active:scale-95 transition-all"
              >
                Sign In
              </button>

              {/* Create Account Button */}
              <button
                onClick={handleCreateAccount}
                className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-lg shadow-lg hover:shadow-2xl active:scale-95 transition-all"
              >
                Create Account
              </button>
            </>
          ) : (
            <>
              {/* Previous Button */}
              <button
                onClick={() => paginate(-1)}
                disabled={currentIndex === 0}
                className="flex-1 py-4 rounded-2xl bg-white/10 border-2 border-white text-white font-bold text-lg backdrop-blur-md hover:bg-white/20 active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Back
              </button>

              {/* Next Button */}
              <button
                onClick={() => paginate(1)}
                className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-lg shadow-lg hover:shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span>Next</span>
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>

        {/* Bottom Text */}
        <p className="text-center text-white/50 text-sm mt-4">
          {currentIndex + 1} / {onboardingSlides.length}
        </p>
      </div>

      {/* Navigation Arrows (Desktop) */}
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => paginate(-1)}
        disabled={currentIndex === 0}
        className="hidden md:flex absolute left-6 top-1/2 transform -translate-y-1/2 z-30 items-center justify-center w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
      >
        ←
      </motion.button>

      <motion.button
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => paginate(1)}
        disabled={currentIndex === onboardingSlides.length - 1}
        className="hidden md:flex absolute right-6 top-1/2 transform -translate-y-1/2 z-30 items-center justify-center w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
      >
        →
      </motion.button>
    </div>
  );
}
