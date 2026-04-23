'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface Streak {
  type: string;
  currentCount: number;
  nextMilestone?: {
    level: string;
    days: number;
    daysUntil: number;
  };
  badges: Array<{
    level: string;
    earnedAt: string;
  }>;
}

interface StreakCardProps {
  streaks: Streak[];
  isLoading?: boolean;
}

export default function StreakCard({ streaks, isLoading }: StreakCardProps) {
  const streakNames = {
    'smart-saver': { icon: '🎯', label: 'Smart Saver Streak', color: 'from-blue-500 to-blue-600' },
    'investor': { icon: '📈', label: 'Investor Streak', color: 'from-green-500 to-emerald-600' },
    'learner': { icon: '🧠', label: 'Learner Streak', color: 'from-purple-500 to-purple-600' },
  };

  const badgeEmojis = {
    bronze: '🥉',
    silver: '🥈',
    gold: '🥇',
    platinum: '💎',
  };

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white/5 backdrop-blur-md rounded-lg xs:rounded-xl p-4 xs:p-6 border border-white/10 animate-pulse"
      >
        <p className="text-gray-400">Loading streaks...</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-gray-500/10 to-gray-500/5 backdrop-blur-md rounded-lg xs:rounded-xl p-4 xs:p-6 border border-white/10"
    >
      {/* Header */}
      <div className="flex items-center gap-2 xs:gap-3 mb-4 xs:mb-6">
        <span className="text-2xl xs:text-3xl">🏆</span>
        <h3 className="text-base xs:text-lg font-bold text-white">Your Streaks</h3>
      </div>

      {/* Streaks */}
      <div className="space-y-3 xs:space-y-4">
        {streaks.map((streak) => {
          const info = streakNames[streak.type as keyof typeof streakNames];
          const progress = Math.min(100, (streak.currentCount / (streak.nextMilestone?.days || 7)) * 100);

          return (
            <motion.div
              key={streak.type}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="rounded-lg p-3 xs:p-4 bg-white/5 border border-white/10"
            >
              {/* Title */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{info.icon}</span>
                  <p className="text-sm xs:text-base font-semibold text-white">{info.label}</p>
                </div>
                <p className={`text-lg xs:text-2xl font-bold bg-gradient-to-r ${info.color} bg-clip-text text-transparent`}>
                  {streak.currentCount}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="mb-2">
                <div className="w-full bg-white/10 rounded-full h-1.5 xs:h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className={`h-full bg-gradient-to-r ${info.color}`}
                  />
                </div>
              </div>

              {/* Next Milestone */}
              {streak.nextMilestone && (
                <p className="text-xs xs:text-sm text-gray-400 mb-3">
                  Next: {streak.nextMilestone.level.charAt(0).toUpperCase() + streak.nextMilestone.level.slice(1)} in {streak.nextMilestone.daysUntil} days
                </p>
              )}

              {/* Badges */}
              {streak.badges && streak.badges.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {streak.badges.map((badge) => (
                    <motion.span
                      key={badge.level}
                      whileHover={{ scale: 1.2 }}
                      className="text-lg xs:text-xl"
                    >
                      {badgeEmojis[badge.level as keyof typeof badgeEmojis]}
                    </motion.span>
                  ))}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Empty State */}
      {streaks.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-8 xs:py-12"
        >
          <p className="text-sm xs:text-base text-gray-400 mb-2">No streaks yet 😢</p>
          <p className="text-xs xs:text-sm text-gray-500">Start making smart financial decisions today!</p>
        </motion.div>
      )}
    </motion.div>
  );
}
