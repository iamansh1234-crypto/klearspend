'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { KlearLoader } from '@/components/Klear';
import { TrendingUp } from 'lucide-react';

interface CategoryData {
  category: string;
  total: number;
  count: number;
  average: number;
  percentage: number;
}

interface SpendingChartProps {
  timeRange?: 'week' | 'month' | 'quarter' | 'year';
  startDate?: Date;
  endDate?: Date;
}

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#FF8C42',
  Transport: '#00B4D8',
  Shopping: '#FF006E',
  Entertainment: '#8338EC',
  Utilities: '#FFBE0B',
  Health: '#FB5607',
  Education: '#06D6A0',
  Invest: '#118AB2',
  Rent: '#073B4C',
  Other: '#A9A9A9',
};

export function SpendingChart({ timeRange = 'month', startDate, endDate }: SpendingChartProps) {
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();

        if (startDate) params.append('startDate', startDate.toISOString());
        if (endDate) params.append('endDate', endDate.toISOString());

        const response = await fetch(`/api/bank/transactions?${params}&limit=1000`);
        const data = await response.json();

        if (!response.ok) throw new Error(data.error);

        setCategoryData(data.analytics?.byCategory || []);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [timeRange, startDate, endDate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <KlearLoader />
      </div>
    );
  }

  if (error || categoryData.length === 0) {
    return (
      <div className="text-center py-12">
        <TrendingUp size={40} className="text-klear-dark opacity-20 mx-auto mb-4" />
        <p className="text-klear-dark opacity-60 font-cascadia">
          No spending data available
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Category Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-lightning border border-klear-dark border-opacity-10 p-6"
      >
        <h3 className="text-lg font-cascadia font-bold text-klear-dark mb-6">
          Breakdown by Category
        </h3>

        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={categoryData}
              dataKey="total"
              nameKey="category"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ category, percentage }) => `${category} ${percentage}%`}
            >
              {categoryData.map(entry => (
                <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] || '#A9A9A9'} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => `₹${Number(value).toLocaleString()}`}
              contentStyle={{
                backgroundColor: '#fff',
                border: '2px solid #ddd',
                borderRadius: '8px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Comparison Chart */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-lightning border border-klear-dark border-opacity-10 p-6"
      >
        <h3 className="text-lg font-cascadia font-bold text-klear-dark mb-6">
          Category Comparison
        </h3>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={categoryData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis dataKey="category" stroke="#666" />
            <YAxis stroke="#666" />
            <Tooltip
              formatter={(value) => `₹${Number(value).toLocaleString()}`}
              contentStyle={{
                backgroundColor: '#fff',
                border: '2px solid #ddd',
                borderRadius: '8px',
              }}
            />
            <Bar dataKey="total" fill="#FF006E" radius={[8, 8, 0, 0]}>
              {categoryData.map(entry => (
                <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Category Details */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-3"
      >
        <h3 className="text-lg font-cascadia font-bold text-klear-dark">Details</h3>

        {categoryData.map(cat => (
          <div
            key={cat.category}
            className="p-4 rounded-lightning bg-white border border-klear-dark border-opacity-10 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: CATEGORY_COLORS[cat.category] }}
              />
              <div>
                <p className="font-cascadia font-medium text-klear-dark">{cat.category}</p>
                <p className="text-xs font-cascadia text-klear-dark opacity-60">
                  {cat.count} transactions • Avg: ₹{cat.average.toLocaleString()}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-cascadia font-semibold text-klear-dark">
                ₹{cat.total.toLocaleString()}
              </p>
              <p className="text-xs font-cascadia text-klear-dark opacity-60">{cat.percentage}%</p>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
