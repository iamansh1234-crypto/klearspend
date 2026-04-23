'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface FinancialMetric {
  label: string;
  value: number;
  max: number;
  color: string;
}

interface InvestmentReadinessProps {
  data: {
    readinessScore: number;
    readinessSignal: 'Ready' | 'Developing' | 'Early' | 'Not Ready';
    incomeConsistency: number;
    surplusStability: number;
    expenseDiscipline: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    monthlySurplus: number;
    narrative?: string;
    expenseHistory?: Array<{ month: Date; amount: number }>;
    incomeHistory?: Array<{ month: Date; amount: number }>;
  };
  onAnalyze?: () => void;
}

export default function InvestmentReadinessComponent({ data, onAnalyze }: InvestmentReadinessProps) {
  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'Ready':
        return '#10b981'; // Green
      case 'Developing':
        return '#f59e0b'; // Amber
      case 'Early':
        return '#3b82f6'; // Blue
      case 'Not Ready':
        return '#ef4444'; // Red
      default:
        return '#6b7280'; // Gray
    }
  };

  const getSignalDescription = (signal: string) => {
    switch (signal) {
      case 'Ready':
        return 'Your financial foundation appears stable for investment exploration.';
      case 'Developing':
        return 'Your financial patterns are strengthening. Continue monitoring consistency.';
      case 'Early':
        return 'Building financial consistency will help with long-term planning.';
      case 'Not Ready':
        return 'Focus on stabilizing income and expenses for now.';
      default:
        return 'Monitor your financial patterns.';
    }
  };

  const signalColor = getSignalColor(data.readinessSignal);
  const metrics: FinancialMetric[] = [
    {
      label: 'Income Consistency',
      value: data.incomeConsistency,
      max: 100,
      color: '#3b82f6',
    },
    {
      label: 'Expense Discipline',
      value: data.expenseDiscipline,
      max: 100,
      color: '#8b5cf6',
    },
    {
      label: 'Surplus Stability',
      value: data.surplusStability,
      max: 100,
      color: '#10b981',
    },
  ];

  const chartData = data.expenseHistory
    ?.map((exp, idx) => {
      const inc = data.incomeHistory?.[idx];
      return {
        month: new Date(exp.month).toLocaleDateString('en-IN', { month: 'short' }),
        expenses: exp.amount,
        income: inc?.amount || 0,
      };
    })
    .slice(-6) || [];

  return (
    <div className="space-y-4 xs:space-y-6 sm:space-y-6">
      {/* Main Readiness Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-gradient-to-br from-white/5 via-white/3 to-transparent backdrop-blur-md border border-white/10 rounded-xl xs:rounded-2xl p-4 xs:p-6 sm:p-8 hover:border-white/20 transition-all"
      >
        <div className="flex flex-col xs:flex-row justify-between items-start xs:items-center gap-3 xs:gap-4 mb-4 xs:mb-6">
          <h2 className="text-lg xs:text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            🎯 Investment Readiness
          </h2>
          {onAnalyze && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onAnalyze}
              className="px-3 xs:px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-xs xs:text-sm font-semibold rounded-lg transition"
            >
              🔄 Re-analyze
            </motion.button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 xs:gap-6 sm:gap-8">
          {/* Readiness Score & Signal */}
          <div className="flex flex-col items-center justify-center">
            <div className="relative w-32 xs:w-40 sm:w-40 h-32 xs:h-40 sm:h-40 mb-4 xs:mb-6">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke={signalColor}
                  strokeWidth="8"
                  strokeDasharray={`${(data.readinessScore / 100) * 282.7} 282.7`}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dasharray 0.8s ease' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-3xl xs:text-4xl sm:text-4xl font-bold text-white">
                  {data.readinessScore}
                </div>
                <div className="text-xs xs:text-sm text-gray-400">/ 100</div>
              </div>
            </div>

            <div
              className="px-4 xs:px-4 py-1.5 xs:py-2 rounded-full font-semibold text-white mb-2 xs:mb-3 text-sm xs:text-base"
              style={{ backgroundColor: signalColor }}
            >
              {data.readinessSignal}
            </div>

            <p className="text-xs xs:text-sm text-gray-300 text-center">
              {getSignalDescription(data.readinessSignal)}
            </p>
          </div>

          {/* Key Metrics */}
          <div className="space-y-3 xs:space-y-4">
            {metrics.map((metric, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-3 xs:p-4 hover:bg-white/10 transition-all"
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-white text-xs xs:text-sm">{metric.label}</span>
                  <span className="text-base xs:text-lg font-bold" style={{ color: metric.color }}>
                    {metric.value}%
                  </span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metric.value}%` }}
                    transition={{ duration: 1, delay: 0.2 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: metric.color }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Narrative Section */}
        {data.narrative && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-4 xs:mt-6 sm:mt-8 bg-white/5 backdrop-blur-sm border-l-4 border-indigo-400 rounded-lg p-3 xs:p-4"
          >
            <p className="text-xs xs:text-sm text-gray-300 italic">💡 {data.narrative}</p>
          </motion.div>
        )}
      </motion.div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-3 xs:gap-4 sm:gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-indigo-500/20 to-indigo-500/5 backdrop-blur-md border border-indigo-400/30 rounded-lg xs:rounded-xl p-3 xs:p-4 sm:p-6 hover:border-indigo-400/50 transition-all"
        >
          <p className="text-gray-300 text-xs xs:text-sm font-medium mb-2">Monthly Income</p>
          <p className="text-lg xs:text-2xl sm:text-2xl font-bold text-white">
            ₹{(data.monthlyIncome || 0).toLocaleString('en-IN')}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-red-500/20 to-red-500/5 backdrop-blur-md border border-red-400/30 rounded-lg xs:rounded-xl p-3 xs:p-4 sm:p-6 hover:border-red-400/50 transition-all"
        >
          <p className="text-gray-300 text-xs xs:text-sm font-medium mb-2">Monthly Expenses</p>
          <p className="text-lg xs:text-2xl sm:text-2xl font-bold text-white">
            ₹{(data.monthlyExpenses || 0).toLocaleString('en-IN')}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 backdrop-blur-md border border-emerald-400/30 rounded-lg xs:rounded-xl p-3 xs:p-4 sm:p-6 hover:border-emerald-400/50 transition-all"
        >
          <p className="text-gray-300 text-xs xs:text-sm font-medium mb-2">Monthly Surplus</p>
          <p className="text-lg xs:text-2xl sm:text-2xl font-bold text-emerald-400">
            ₹{(data.monthlySurplus || 0).toLocaleString('en-IN')}
          </p>
        </motion.div>
      </div>

      {/* Financial Trends Chart */}
      {chartData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white/5 backdrop-blur-md border border-white/10 rounded-lg xs:rounded-xl p-4 xs:p-6 sm:p-6 overflow-x-auto hover:border-white/20 transition-all"
        >
          <h3 className="text-base xs:text-lg sm:text-lg font-semibold text-white mb-4">💰 Income vs Expenses Trend</h3>
          <div className="w-full min-h-64 xs:min-h-72 sm:min-h-80">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" style={{ fontSize: '12px' }} />
                <YAxis stroke="rgba(255,255,255,0.5)" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                  formatter={(value) => `₹${value?.toLocaleString('en-IN')}`}
                />
                <Legend wrapperStyle={{ color: '#fff' }} />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#10b981"
                  fillOpacity={1}
                  fill="url(#colorIncome)"
                  strokeWidth={2}
                  name="Income"
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  stroke="#ef4444"
                  fillOpacity={1}
                  fill="url(#colorExpenses)"
                  strokeWidth={2}
                  name="Expenses"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}
    </div>
  );
}
