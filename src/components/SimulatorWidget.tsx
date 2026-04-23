'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface SimulatorWidgetProps {
  impactAmount: number;
  onSimulate: (amount: number, riskLevel: string) => void;
}

export default function SimulatorWidget({
  impactAmount,
  onSimulate,
}: SimulatorWidgetProps) {
  const [selectedRisk, setSelectedRisk] = useState<'low' | 'medium' | 'high'>('low');

  const options = [
    {
      level: 'low' as const,
      name: 'SAFE - Index Fund (Nifty 50)',
      emoji: '🟢',
      description: 'Top 50 companies in India',
      return6m: Math.round(impactAmount * 0.12 / 2),
      return1y: Math.round(impactAmount * 0.12),
      reason: 'Diversified & stable',
      riskInfo: 'Very Low Risk - Perfect for beginners',
    },
    {
      level: 'medium' as const,
      name: 'BALANCED - TCS Stock',
      emoji: '🟡',
      description: "India's largest IT company",
      return6m: Math.round(impactAmount * 0.15 / 2),
      return1y: Math.round(impactAmount * 0.15),
      reason: 'Stable IT leader',
      riskInfo: 'Medium Risk - Growing steadily',
    },
    {
      level: 'high' as const,
      name: 'GROWTH - Bajaj Auto',
      emoji: '🔴',
      description: 'Rising two-wheeler demand',
      return6m: Math.round(impactAmount * 0.25 / 2),
      return1y: Math.round(impactAmount * 0.25),
      reason: 'Higher growth potential',
      riskInfo: 'Higher Risk - More rewards possible',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-purple-500/20 to-blue-500/20 backdrop-blur-md rounded-lg xs:rounded-xl p-4 xs:p-6 border border-purple-400/30"
    >
      {/* Header */}
      <div className="flex items-center gap-2 xs:gap-3 mb-4 xs:mb-6">
        <span className="text-2xl xs:text-3xl">🚀</span>
        <div>
          <h3 className="text-base xs:text-lg font-bold text-white">What If You Invested?</h3>
          <p className="text-xs xs:text-sm text-gray-400">₹{impactAmount.toLocaleString('en-IN')} could grow...</p>
        </div>
      </div>

      {/* Options */}
      <div className="space-y-2 xs:space-y-3 mb-6 xs:mb-8">
        {options.map((option) => (
          <motion.button
            key={option.level}
            onClick={() => setSelectedRisk(option.level)}
            className={`w-full text-left p-3 xs:p-4 rounded-lg transition ${
              selectedRisk === option.level
                ? 'bg-white/20 border-2 border-white/40'
                : 'bg-white/5 border border-white/10 hover:bg-white/10'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">{option.emoji}</span>
                <div>
                  <p className="text-xs xs:text-sm font-semibold text-white">{option.name}</p>
                  <p className="text-xs text-gray-400">{option.description}</p>
                </div>
              </div>
            </div>

            {/* Projections */}
            <div className="grid grid-cols-2 gap-2 xs:gap-3 mt-3 xs:mt-4">
              <div className="bg-white/5 rounded p-2">
                <p className="text-xs text-gray-400 mb-0.5">6 Months</p>
                <p className="text-sm xs:text-base font-bold text-green-300">₹{option.return6m.toLocaleString('en-IN')}</p>
              </div>
              <div className="bg-white/5 rounded p-2">
                <p className="text-xs text-gray-400 mb-0.5">1 Year</p>
                <p className="text-sm xs:text-base font-bold text-green-300">₹{option.return1y.toLocaleString('en-IN')}</p>
              </div>
            </div>

            {/* Risk Info */}
            {selectedRisk === option.level && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-3 xs:mt-4 pt-3 xs:pt-4 border-t border-white/10"
              >
                <p className="text-xs xs:text-sm text-gray-300 mb-2">{option.reason}</p>
                <p className="text-xs text-gray-400">{option.riskInfo}</p>
              </motion.div>
            )}
          </motion.button>
        ))}
      </div>

      {/* Important Note */}
      <div className="bg-amber-500/10 border border-amber-400/30 rounded-lg p-3 xs:p-4 mb-4 xs:mb-6">
        <p className="text-xs xs:text-sm text-amber-300">
          ℹ️ <span className="font-semibold">Note:</span> These are potential returns, not guaranteed. Past performance doesn't guarantee future results.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col xs:flex-row gap-3 xs:gap-4">
        <button
          onClick={() => onSimulate(impactAmount, selectedRisk)}
          className="flex-1 px-3 xs:px-4 py-2 xs:py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-lg hover:shadow-lg transition text-sm xs:text-base"
        >
          💰 Invest This Amount
        </button>
        <button className="flex-1 px-3 xs:px-4 py-2 xs:py-3 border border-white/20 text-gray-300 font-semibold rounded-lg hover:bg-white/5 transition text-sm xs:text-base">
          📚 Learn More
        </button>
      </div>
    </motion.div>
  );
}
