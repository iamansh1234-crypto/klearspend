'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface LeaderboardUser {
  userId: string;
  userName: string;
  userImage?: string;
  totalXP: number;
  rank: number;
  streak?: number;
}

interface LeaderboardPanelProps {
  leaderboard: LeaderboardUser[];
  userRank?: number;
  isLoading?: boolean;
}

export default function LeaderboardPanel({ leaderboard, userRank = 1, isLoading }: LeaderboardPanelProps) {
  const placeMedals = {
    1: '🥇',
    2: '🥈',
    3: '🥉',
  };

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white/5 backdrop-blur-md rounded-lg xs:rounded-xl p-4 xs:p-6 border border-white/10 animate-pulse"
      >
        <p className="text-gray-400">Loading leaderboard...</p>
      </motion.div>
    );
  }

  const topPlayers = leaderboard.slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-indigo-500/10 to-blue-500/5 backdrop-blur-md rounded-lg xs:rounded-xl p-4 xs:p-6 border border-white/10"
    >
      {/* Header */}
      <div className="flex items-center gap-2 xs:gap-3 mb-4 xs:mb-6">
        <span className="text-2xl xs:text-3xl">🏅</span>
        <h3 className="text-base xs:text-lg font-bold text-white">Leaderboard</h3>
        {userRank && (
          <span className="ml-auto text-xs xs:text-sm font-semibold bg-indigo-500/30 text-indigo-200 px-2 xs:px-3 py-1 rounded-full">
            Your Rank: #{userRank}
          </span>
        )}
      </div>

      {/* Leaderboard List */}
      <div className="space-y-2 xs:space-y-3">
        {topPlayers.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-6 xs:py-8"
          >
            <p className="text-sm xs:text-base text-gray-400 mb-1">No rankings yet 📊</p>
            <p className="text-xs xs:text-sm text-gray-500">
              Be the first to unlock achievements!
            </p>
          </motion.div>
        ) : (
          topPlayers.map((user, index) => {
            const medal = placeMedals[user.rank as keyof typeof placeMedals];
            const isCurrentUser = index === 0; // Simplified - in real app, compare with current user

            return (
              <motion.div
                key={user.userId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-center gap-3 xs:gap-4 p-3 xs:p-4 rounded-lg transition-all ${
                  isCurrentUser
                    ? 'bg-indigo-500/30 border border-indigo-400/50'
                    : 'bg-white/5 border border-white/10 hover:bg-white/10'
                }`}
              >
                {/* Rank Medal */}
                <div className="text-xl xs:text-2xl flex-shrink-0">
                  {medal || `#${user.rank}`}
                </div>

                {/* User Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {user.userImage && (
                      <img
                        src={user.userImage}
                        alt={user.userName}
                        className="w-6 h-6 xs:w-8 xs:h-8 rounded-full object-cover"
                      />
                    )}
                    <p className="text-sm xs:text-base font-semibold text-white truncate">
                      {user.userName}
                      {isCurrentUser && <span className="ml-1 text-xs xs:text-sm text-indigo-300">(You)</span>}
                    </p>
                  </div>
                  {user.streak && (
                    <p className="text-xs text-gray-400 mt-1">
                      🔥 {user.streak} day streak
                    </p>
                  )}
                </div>

                {/* XP Score */}
                <div className="text-right flex-shrink-0">
                  <p className="text-xs xs:text-sm font-bold text-indigo-300">
                    {user.totalXP.toLocaleString()} XP
                  </p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* View All Link */}
      {leaderboard.length > 5 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 xs:mt-6 pt-4 xs:pt-6 border-t border-white/10 text-center"
        >
          <button className="text-xs xs:text-sm font-semibold text-indigo-300 hover:text-indigo-200 transition-colors">
            View all {leaderboard.length} players →
          </button>
        </motion.div>
      )}

      {/* Motivational Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-4 xs:mt-6 pt-4 xs:pt-6 border-t border-white/10 text-center"
      >
        <p className="text-xs xs:text-sm text-gray-400 italic">
          🚀 Keep making smart financial decisions to climb the leaderboard!
        </p>
      </motion.div>
    </motion.div>
  );
}
