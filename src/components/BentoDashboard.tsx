'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { getCategoryColor, getMerchantIcon } from '@/utils/merchantIcons';
import { formatCurrency } from '@/utils/calculations';

interface DashboardProps {
  totalSpend: number;
  dailyAverage: number;
  categoryBreakdown: Record<string, number>;
  monthChange: number;
  recentTransactions: any[];
  healthScore: number;
  onAddTransaction?: () => void;
  onDeleteTransaction?: (id: string) => Promise<void>;
}

const COLORS = ['#0C63E4', '#00D9FF', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F'];

export default function BentoDashboard({
  totalSpend,
  dailyAverage,
  categoryBreakdown,
  monthChange,
  recentTransactions,
  healthScore,
  onAddTransaction,
  onDeleteTransaction,
}: DashboardProps) {
  const categoryData = Object.entries(categoryBreakdown).map(([name, value]) => ({
    name,
    value: value as number,
  }));

  const chartData = [
    { month: 'Week 1', amount: Math.floor(totalSpend * 0.2) },
    { month: 'Week 2', amount: Math.floor(totalSpend * 0.25) },
    { month: 'Week 3', amount: Math.floor(totalSpend * 0.3) },
    { month: 'Week 4', amount: Math.floor(totalSpend * 0.25) },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 100 },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4 auto-rows-[180px] sm:auto-rows-[200px]"
    >
      {/* Total Spend Card - Large */}
      <motion.div
        variants={itemVariants}
        className="col-span-1 sm:col-span-2 lg:col-span-2 xl:col-span-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl sm:rounded-2xl p-4 sm:p-6 flex flex-col justify-between text-white shadow-lg hover:shadow-xl transition"
      >
        <div>
          <p className="text-xs sm:text-sm font-medium opacity-90">Monthly Cash Flow</p>
          <h3 className="text-2xl sm:text-3xl font-bold mt-2 flex items-baseline gap-2 flex-wrap">
            ₹{totalSpend.toLocaleString('en-IN')}
            <span className={`text-sm sm:text-lg font-semibold ${monthChange >= 0 ? 'text-orange-300' : 'text-green-300'}`}>
              {monthChange >= 0 ? '+' : ''}{monthChange}%
            </span>
          </h3>
        </div>
        <p className="text-xs opacity-75">vs last month</p>
      </motion.div>

      {/* Daily Average Card */}
      <motion.div
        variants={itemVariants}
        className="col-span-1 sm:col-span-1 lg:col-span-1 xl:col-span-1 bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 flex flex-col justify-between shadow hover:shadow-lg transition"
      >
        <p className="text-xs font-medium text-gray-500">Daily Avg</p>
        <h3 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">₹{dailyAverage.toLocaleString('en-IN')}</h3>
        <p className="text-xs text-gray-400">per day</p>
      </motion.div>

      {/* Health Score Card */}
      <motion.div
        variants={itemVariants}
        className="col-span-1 sm:col-span-1 lg:col-span-1 xl:col-span-1 bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 flex flex-col justify-between shadow hover:shadow-lg transition"
      >
        <p className="text-xs font-medium text-gray-500">Health Score</p>
        <div className="flex items-center gap-2">
          <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{healthScore}</h3>
          <span className="text-lg sm:text-xl">🔥</span>
        </div>
        <p className="text-xs text-gray-400">out of 100</p>
      </motion.div>

      {/* Category Breakdown - PieChart */}
      <motion.div
        variants={itemVariants}
        className="col-span-1 sm:col-span-2 lg:col-span-2 xl:col-span-2 bg-white rounded-xl sm:rounded-2xl p-3 sm:p-6 shadow hover:shadow-lg transition"
      >
        <p className="text-xs sm:text-sm font-semibold text-gray-900 mb-3 sm:mb-4">Spending by Category</p>
        <ResponsiveContainer width="100%" height={120}>
          <PieChart>
            <Pie
              data={categoryData}
              cx="50%"
              cy="50%"
              innerRadius={25}
              outerRadius={55}
              paddingAngle={2}
              dataKey="value"
            >
              {categoryData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Add Transaction Button */}
      <motion.button
        variants={itemVariants}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onAddTransaction}
        className="col-span-1 sm:col-span-1 lg:col-span-1 xl:col-span-1 bg-gradient-to-br from-green-400 to-green-500 rounded-xl sm:rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center text-white font-semibold shadow-lg hover:shadow-xl transition cursor-pointer"
      >
        <span className="text-2xl sm:text-3xl mb-1 sm:mb-2">➕</span>
        <span className="text-xs sm:text-sm">Add Expense</span>
      </motion.button>

      {/* Trend Chart */}
      <motion.div
        variants={itemVariants}
        className="col-span-1 sm:col-span-2 lg:col-span-2 xl:col-span-2 bg-white rounded-xl sm:rounded-2xl p-3 sm:p-6 shadow hover:shadow-lg transition"
      >
        <p className="text-xs sm:text-sm font-semibold text-gray-900 mb-3 sm:mb-4">Weekly Trend</p>
        <ResponsiveContainer width="100%" height={120}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0C63E4" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#0C63E4" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis dataKey="month" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 9 }} />
            <Tooltip />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="#0C63E4"
              fillOpacity={1}
              fill="url(#colorAmount)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Recent Transactions - Spanning */}
      <motion.div
        variants={itemVariants}
        className="col-span-1 sm:col-span-2 lg:col-span-4 xl:col-span-6 bg-white rounded-xl sm:rounded-2xl p-3 sm:p-6 shadow hover:shadow-lg transition"
      >
        <p className="text-xs sm:text-sm font-semibold text-gray-900 mb-3 sm:mb-4">Recent Activity</p>
        <div className="space-y-2 sm:space-y-3 max-h-60 overflow-y-auto">
          {recentTransactions.length === 0 ? (
            <p className="text-xs sm:text-sm text-gray-400 text-center py-8">No transactions yet. Add one to get started!</p>
          ) : (
            recentTransactions.map((txn, idx) => (
              <motion.div
                key={txn._id || idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex items-center justify-between p-2 sm:p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition group gap-2"
              >
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <div className={`w-8 sm:w-10 h-8 sm:h-10 rounded-lg flex items-center justify-center text-sm sm:text-lg flex-shrink-0 ${getCategoryColor(txn.category)}`}>
                    {getMerchantIcon(txn.merchant)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-gray-900 truncate">{txn.title}</p>
                    <p className="text-xs text-gray-500">{new Date(txn.date).toLocaleDateString('en-IN')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
                  <div className="text-right">
                    <p className="text-xs sm:text-sm font-bold text-gray-900 whitespace-nowrap">₹{txn.amount}</p>
                    <p className="text-xs text-gray-500 truncate">{txn.category}</p>
                  </div>
                  {onDeleteTransaction && (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this transaction?')) {
                          onDeleteTransaction(txn._id);
                        }
                      }}
                      className="px-1.5 sm:px-2 py-1 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity rounded hover:bg-red-50 text-sm sm:text-base flex-shrink-0"
                      title="Delete transaction"
                    >
                      🗑️
                    </motion.button>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
