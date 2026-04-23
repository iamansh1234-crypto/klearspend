'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface Achievement {
  _id: string;
  badge: {
    icon: string;
    name: string;
    description: string;
  };
  unlockedAt: string;
  xpReward: number;
}

interface AchievementsPanelProps {
  achievements: Achievement[];
  isLoading?: boolean;
}

export default function AchievementsPanel({ achievements, isLoading }: AchievementsPanelProps) {
  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white/5 backdrop-blur-md rounded-lg xs:rounded-xl p-4 xs:p-6 border border-white/10 animate-pulse"
      >
        <p className="text-gray-400">Loading achievements...</p>
      </motion.div>
    );
  }

  const recentAchievements = achievements.slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-amber-500/10 to-orange-500/5 backdrop-blur-md rounded-lg xs:rounded-xl p-4 xs:p-6 border border-white/10"
    >
      {/* Header */}
      <div className="flex items-center gap-2 xs:gap-3 mb-4 xs:mb-6">
        <span className="text-2xl xs:text-3xl">🎖️</span>
        <h3 className="text-base xs:text-lg font-bold text-white">Achievements</h3>
        {achievements.length > 0 && (
          <span className="ml-auto text-xs xs:text-sm font-semibold bg-amber-500/30 text-amber-200 px-2 xs:px-3 py-1 rounded-full">
            {achievements.length} unlocked
          </span>
        )}
      </div>

      {/* Achievements List */}
      <div className="space-y-2 xs:space-y-3">
        {recentAchievements.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-6 xs:py-8"
          >
            <p className="text-sm xs:text-base text-gray-400 mb-1">No achievements yet 🎯</p>
            <p className="text-xs xs:text-sm text-gray-500">
              Start making financial moves to unlock achievements!
            </p>
          </motion.div>
        ) : (
          recentAchievements.map((achievement, index) => (
            <motion.div
              key={achievement._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-3 xs:gap-4 p-3 xs:p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all group cursor-pointer"
            >
              {/* Badge Icon */}
              <div className="text-2xl xs:text-3xl group-hover:scale-110 transition-transform">
                {achievement.badge.icon}
              </div>

              {/* Achievement Details */}
              <div className="flex-1 min-w-0">
                <p className="text-sm xs:text-base font-semibold text-white truncate">
                  {achievement.badge.name}
                </p>
                <p className="text-xs xs:text-sm text-gray-400 line-clamp-1">
                  {achievement.badge.description}
                </p>
              </div>

              {/* XP & Date */}
              <div className="text-right flex-shrink-0">
                <p className="text-xs xs:text-sm font-bold text-amber-300">
                  +{achievement.xpReward} XP
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(achievement.unlockedAt).toLocaleDateString()}
                </p>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* View All Link */}
      {achievements.length > 5 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 xs:mt-6 pt-4 xs:pt-6 border-t border-white/10 text-center"
        >
          <button className="text-xs xs:text-sm font-semibold text-amber-300 hover:text-amber-200 transition-colors">
            View all {achievements.length} achievements →
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}
