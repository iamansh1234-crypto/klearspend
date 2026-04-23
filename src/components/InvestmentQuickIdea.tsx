'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface InvestmentIdea {
  symbolOrName: string;
  currentPrice: number;
  trend: 'up' | 'down';
  riskLevel: 'low' | 'medium' | 'high';
  explanation: string;
  sixMonthReturn: number;
  category: string;
  description: string;
}

interface InvestmentQuickIdeaProps {
  idea: InvestmentIdea;
  onLearnMore: () => void;
}

export default function InvestmentQuickIdea({
  idea,
  onLearnMore,
}: InvestmentQuickIdeaProps) {
  const riskColors = {
    low: 'from-green-500/20 to-green-500/10 border-green-400/30 text-green-300',
    medium: 'from-amber-500/20 to-amber-500/10 border-amber-400/30 text-amber-300',
    high: 'from-red-500/20 to-red-500/10 border-red-400/30 text-red-300',
  };

  const riskIcons = {
    low: '🟢',
    medium: '🟡',
    high: '🔴',
  };

  const trendIcon = idea.trend === 'up' ? '📈' : '📉';
  const color = riskColors[idea.riskLevel];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-gradient-to-br ${color} backdrop-blur-md rounded-lg xs:rounded-xl p-4 xs:p-6 border`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3 xs:mb-4">
        <div className="flex-1">
          <h3 className="text-base xs:text-lg font-bold text-white">
            {idea.symbolOrName}
          </h3>
          <p className="text-xs xs:text-sm text-gray-400 mt-1">{idea.description}</p>
        </div>
        <span className="text-2xl xs:text-3xl">{trendIcon}</span>
      </div>

      {/* Trend & Price */}
      <div className="mb-4 xs:mb-6">
        <p className="text-xs xs:text-sm text-gray-400 mb-1">Current Price</p>
        <p className="text-xl xs:text-2xl font-bold text-white">₹{idea.currentPrice.toLocaleString('en-IN')}</p>
        <p className="text-xs xs:text-sm text-gray-400 mt-2">{idea.trend === 'up' ? '📊 Trending Up' : '📊 Trending Down'}</p>
      </div>

      {/* Explanation */}
      <div className="bg-white/5 rounded-lg p-3 xs:p-4 mb-4 xs:mb-6">
        <p className="text-xs xs:text-sm text-gray-300 leading-relaxed">
          💡 {idea.explanation}
        </p>
      </div>

      {/* Risk & Return */}
      <div className="grid grid-cols-2 gap-3 xs:gap-4 mb-4 xs:mb-6">
        <div className="bg-white/5 rounded-lg p-2 xs:p-3">
          <p className="text-xs text-gray-400 mb-1">Risk Level</p>
          <p className="text-base xs:text-lg font-bold">
            {riskIcons[idea.riskLevel]} {idea.riskLevel.toUpperCase()}
          </p>
        </div>
        <div className="bg-white/5 rounded-lg p-2 xs:p-3">
          <p className="text-xs text-gray-400 mb-1">6-Month Return</p>
          <p className="text-base xs:text-lg font-bold text-green-300">~{idea.sixMonthReturn}%</p>
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={onLearnMore}
        className="w-full px-3 xs:px-4 py-2 xs:py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:shadow-lg transition text-sm xs:text-base"
      >
        Learn More & Add to Watchlist
      </button>
    </motion.div>
  );
}
