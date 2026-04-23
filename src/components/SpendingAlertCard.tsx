'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface SpendingAlertCardProps {
  category: string;
  weeklyAmount: number;
  lastWeekAmount: number;
  nudgeMessage: string;
  impactAmount: number;
  onDismiss: () => void;
  onInvest: () => void;
}

export default function SpendingAlertCard({
  category,
  weeklyAmount,
  lastWeekAmount,
  nudgeMessage,
  impactAmount,
  onDismiss,
  onInvest,
}: SpendingAlertCardProps) {
  const percentageChange = ((weeklyAmount - lastWeekAmount) / lastWeekAmount) * 100;

  const categoryEmoji = {
    food_delivery: '🍔',
    gaming: '🎮',
    streaming: '🎬',
    shopping: '🛍️',
    dining: '🍽️',
    entertainment: '🎉',
  }[category] || '💰';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-red-500/20 to-orange-500/20 backdrop-blur-md rounded-lg xs:rounded-xl p-4 xs:p-6 border border-red-400/30"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3 xs:mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl xs:text-3xl">{categoryEmoji}</span>
          <div>
            <h3 className="text-base xs:text-lg font-bold text-white capitalize">
              {category.replace('_', ' ')} Alert
            </h3>
            <p className="text-xs xs:text-sm text-red-300">⬆️ +{percentageChange.toFixed(0)}% increase</p>
          </div>
        </div>
        <button
          onClick={onDismiss}
          className="text-gray-400 hover:text-gray-300 text-lg"
        >
          ✕
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 xs:gap-4 mb-4 xs:mb-6">
        <div className="bg-white/5 rounded-lg p-2 xs:p-3">
          <p className="text-xs xs:text-sm text-gray-400 mb-1">This Week</p>
          <p className="text-base xs:text-lg font-bold text-red-300">₹{weeklyAmount.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white/5 rounded-lg p-2 xs:p-3">
          <p className="text-xs xs:text-sm text-gray-400 mb-1">Last Week</p>
          <p className="text-base xs:text-lg font-bold text-gray-400">₹{lastWeekAmount.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Message */}
      <p className="text-xs xs:text-sm text-gray-300 mb-4 leading-relaxed">
        {nudgeMessage}
      </p>

      {/* Action */}
      <div className="bg-gradient-to-r from-blue-500/20 to-blue-500/10 rounded-lg p-3 xs:p-4 mb-4 xs:mb-6 border border-blue-400/30">
        <p className="text-xs xs:text-sm text-blue-300 font-semibold mb-2">💡 What if you invested?</p>
        <p className="text-xs xs:text-sm text-blue-200">
          ₹{impactAmount.toLocaleString('en-IN')} could become ₹{(impactAmount * 1.12).toLocaleString('en-IN')} in 6 months with a safe index fund!
        </p>
      </div>

      {/* Buttons */}
      <div className="flex flex-col xs:flex-row gap-3 xs:gap-4">
        <button
          onClick={onDismiss}
          className="flex-1 px-3 xs:px-4 py-2 xs:py-2.5 border border-white/20 text-gray-300 font-semibold rounded-lg hover:bg-white/5 transition text-sm xs:text-base"
        >
          Dismiss
        </button>
        <button
          onClick={onInvest}
          className="flex-1 px-3 xs:px-4 py-2 xs:py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-lg hover:shadow-lg transition text-sm xs:text-base"
        >
          🚀 Show Investment Options
        </button>
      </div>
    </motion.div>
  );
}
