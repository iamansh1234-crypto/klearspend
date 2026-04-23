'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface Asset {
  name: string;
  value: number;
  type: string;
  allocationPercentage: number;
}

interface PortfolioOverviewProps {
  data: {
    totalPortfolioValue: number;
    assets: Asset[];
    allocationBreakdown: {
      equity: number;
      debt: number;
      commodities: number;
      realEstate: number;
      other: number;
    };
  };
}

export default function PortfolioOverviewComponent({ data }: PortfolioOverviewProps) {
  const allocationData = [
    { name: 'Equity', value: data.allocationBreakdown.equity, color: '#3b82f6' },
    { name: 'Debt', value: data.allocationBreakdown.debt, color: '#10b981' },
    { name: 'Commodities', value: data.allocationBreakdown.commodities, color: '#f59e0b' },
    { name: 'Real Estate', value: data.allocationBreakdown.realEstate, color: '#8b5cf6' },
    { name: 'Other', value: data.allocationBreakdown.other, color: '#6b7280' },
  ].filter((item) => item.value > 0);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#6b7280'];

  return (
    <div className="space-y-4 xs:space-y-6 sm:space-y-6 mt-6 xs:mt-8 sm:mt-8">
      {/* Portfolio Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-gradient-to-br from-blue-500/20 to-indigo-500/20 backdrop-blur-md rounded-xl xs:rounded-2xl p-4 xs:p-6 sm:p-8 border border-blue-400/30"
      >
        <h2 className="text-lg xs:text-xl sm:text-2xl font-bold text-white mb-2">📈 Portfolio Overview</h2>
        <p className="text-xs xs:text-sm text-gray-300 mb-4 xs:mb-6">Unified view of your investments across all sources</p>

        <div className="text-2xl xs:text-3xl sm:text-4xl font-bold text-blue-300 mb-3 xs:mb-4">
          ₹{(data.totalPortfolioValue || 0).toLocaleString('en-IN')}
        </div>
        <p className="text-xs xs:text-sm text-gray-400">Total Portfolio Value</p>
      </motion.div>

      {/* Allocation Breakdown */}
      {allocationData.length > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/5 backdrop-blur-md rounded-lg xs:rounded-xl p-4 xs:p-6 sm:p-8 border border-white/10"
        >
          <h3 className="text-base xs:text-lg font-semibold text-white mb-3 xs:mb-4">Asset Allocation</h3>
          <div className="overflow-x-auto">
            <ResponsiveContainer width="100%" height={250} minWidth={300}>
              <PieChart>
                <Pie
                  data={allocationData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={60}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {allocationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => `${value}%`}
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Legend 
                  wrapperStyle={{
                    paddingTop: '12px',
                    color: '#e5e7eb'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/5 backdrop-blur-md rounded-lg xs:rounded-xl p-6 xs:p-8 sm:p-10 border border-white/10 text-center"
        >
          <p className="text-sm xs:text-base text-gray-400">No portfolio data yet. Start adding your investments!</p>
        </motion.div>
      )}

      {/* Assets List */}
      {data.assets.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/5 backdrop-blur-md rounded-lg xs:rounded-xl overflow-hidden border border-white/10"
        >
          <div className="px-3 xs:px-4 sm:px-6 py-3 xs:py-4 bg-white/10 border-b border-white/10">
            <h3 className="text-base xs:text-lg font-semibold text-white">Your Assets</h3>
          </div>
          <div className="divide-y divide-white/10">
            {data.assets.map((asset, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + idx * 0.05 }}
                className="px-3 xs:px-4 sm:px-6 py-3 xs:py-4 hover:bg-white/5 transition-colors"
              >
                <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-2 xs:gap-3 mb-2 xs:mb-3">
                  <div className="flex-1">
                    <p className="font-semibold text-white text-sm xs:text-base">{asset.name}</p>
                    <p className="text-xs xs:text-sm text-gray-400">{asset.type}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-white text-sm xs:text-base">
                      ₹{(asset.value || 0).toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-gray-400">{asset.allocationPercentage}% allocation</p>
                  </div>
                </div>
                <div className="w-full bg-white/10 rounded-full h-1.5 xs:h-2">
                  <div
                    className="h-full bg-gradient-to-r from-blue-400 to-blue-500 rounded-full transition-all"
                    style={{ width: `${asset.allocationPercentage}%` }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Portfolio Sources */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-br from-blue-500/20 to-blue-500/10 backdrop-blur-md rounded-lg xs:rounded-xl p-4 xs:p-6 sm:p-8 border border-blue-400/30"
      >
        <h3 className="font-semibold text-white mb-2 xs:mb-3 text-sm xs:text-base">📊 Data Sources</h3>
        <div className="space-y-1.5 xs:space-y-2 text-xs xs:text-sm text-gray-300">
          <p>✓ Manual Input</p>
          <p>◇ Email Parsing (Coming Soon)</p>
          <p>◇ Broker Integration (Coming Soon)</p>
        </div>
      </motion.div>
    </div>
  );
}
