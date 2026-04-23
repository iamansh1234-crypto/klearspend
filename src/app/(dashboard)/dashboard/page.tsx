'use client'

import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import TransactionForm from '@/components/TransactionForm';
import KashAI from '@/components/KashAI';
import StreakCard from '@/components/StreakCard';
import AchievementsPanel from '@/components/AchievementsPanel';
import LeaderboardPanel from '@/components/LeaderboardPanel';
import { EnhancedBankDashboard } from '@/components/Bank';
import { getMonthName } from '@/utils/calculations';

/* ==================== GAMIFICATION FEATURE ==================== */
/* Zyada new lage to purane dashboard ke liye:
   - BentoDashboard component uncomment kro
   - InsightsPanel component uncomment kro
   - Line ~170 ke neeche purana JSX uncomment kro
   - Neeche likhha gamification wale components comment kro
============================================================ */

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [streaks, setStreaks] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalSpend: 0,
    dailyAverage: 0,
    categoryBreakdown: {} as Record<string, number>,
    monthChange: 0,
    healthScore: 50,
  });
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(true);
  const [insightLoading, setInsightLoading] = useState(false);

  // Fetch transactions
  const fetchTransactions = useCallback(async () => {
    if (!session?.user?.id) return;

    try {
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();

      const response = await fetch(`/api/transactions?month=${month}&year=${year}`);
      const data = await response.json();

      // Ensure data is always an array
      const transactions = Array.isArray(data) ? data : [];
      setTransactions(transactions);

      // Calculate stats
      const totalSpend = transactions.reduce((sum: number, txn: any) => sum + (txn.amount || 0), 0);
      const categoryBreakdown: Record<string, number> = {};
      const daysWithTransactions = new Set();

      transactions.forEach((txn: any) => {
        const category = txn.category || 'Other';
        categoryBreakdown[category] = (categoryBreakdown[category] || 0) + (txn.amount || 0);
        if (txn.date) {
          daysWithTransactions.add(new Date(txn.date).toDateString());
        }
      });

      const dailyAverage = daysWithTransactions.size > 0 
        ? Math.round(totalSpend / daysWithTransactions.size) 
        : 0;

      setStats({
        totalSpend,
        dailyAverage,
        categoryBreakdown,
        monthChange: 12,
        healthScore: Math.min(100, 50 + transactions.length * 2),
      });

      setLoading(false);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setTransactions([]);
      setStats({
        totalSpend: 0,
        dailyAverage: 0,
        categoryBreakdown: {},
        monthChange: 0,
        healthScore: 50,
      });
      setLoading(false);
    }
  }, [session?.user?.id]);

  // Fetch gamification data
  const fetchGamificationData = useCallback(async () => {
    if (!session?.user?.id) return;

    try {
      const [streaksRes, achievementsRes, leaderboardRes] = await Promise.all([
        fetch('/api/gamification/streaks'),
        fetch('/api/gamification/achievements'),
        fetch('/api/gamification/leaderboard'),
      ]);

      if (streaksRes.ok) {
        const streaksData = await streaksRes.json();
        setStreaks(streaksData);
      }

      if (achievementsRes.ok) {
        const achievementsData = await achievementsRes.json();
        setAchievements(achievementsData);
      }

      if (leaderboardRes.ok) {
        const leaderboardData = await leaderboardRes.json();
        setLeaderboard(leaderboardData);
      }
    } catch (error) {
      console.error('Error fetching gamification data:', error);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    if (status === 'loading') return;
    if (status === 'unauthenticated') {
      router.push('/signin');
      return;
    }
    fetchTransactions();
    fetchGamificationData();
  }, [status, session, fetchTransactions, fetchGamificationData, router]);

  const handleAddTransaction = async (data: any) => {
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        await fetchTransactions();
        setShowForm(false);
      }
    } catch (error) {
      console.error('Error adding transaction:', error);
    }
  };

  const handleDeleteTransaction = async (transactionId: string) => {
    try {
      const response = await fetch(`/api/transactions/${transactionId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchTransactions();
      } else {
        alert('❌ Failed to delete transaction');
      }
    } catch (error) {
      console.error('Error deleting transaction:', error);
      alert('❌ Error deleting transaction');
    }
  };

  const handleGenerateInsight = async () => {
    if (transactions.length === 0) {
      setInsight('Add some transactions first to get insights!');
      return;
    }

    setInsightLoading(true);
    try {
      const response = await fetch('/api/insights', {
        method: 'POST',
      });

      if (response.ok) {
        const data = await response.json();
        setInsight(data.message);
      }
    } catch (error) {
      console.error('Error generating insight:', error);
    } finally {
      setInsightLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="flex items-center justify-center h-screen" style={{ background: '#FFF3d1' }}>
        <div className="text-center">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2 }} className="w-12 h-12 rounded-full border-4" style={{ borderColor: '#FFd68a', borderTopColor: '#8238eb' }} />
          <p className="text-[#300d35] font-cascadia mt-4">Loading your financial dashboard...</p>
        </div>
      </div>
    );
  }

  const firstName = session?.user?.name?.split(' ')[0] || 'there';

  return (
    <div className="min-h-screen" style={{ background: '#FFF3d1' }}>
      <div className="max-w-7xl mx-auto px-4 py-8 pb-20">
        
        {/* ============ HERO SECTION ============ */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12 rounded-3xl p-8 md:p-12 text-white relative overflow-hidden shadow-2xl"
          style={{ background: 'linear-gradient(135deg, #8238eb 0%, #6a1f9f 100%)' }}
        >
          {/* Background gradient accent */}
          <motion.div
            className="absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
            style={{ background: 'rgba(255, 214, 10, 0.15)' }}
          />
          
          <div className="relative z-10">
            {/* Top Row - Lightning + Button */}
            <div className="flex justify-between items-start mb-8">
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="text-5xl"
              >
                ⚡
              </motion.div>
              
              {/* Quick CTA Button */}
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 15px 35px rgba(255, 214, 10, 0.4)' }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowForm(true)}
                className="px-6 md:px-8 py-3 md:py-4 font-mortend font-bold rounded-2xl hover:shadow-2xl transition-all text-base md:text-lg shadow-lg"
                style={{ background: '#FFd68a', color: '#300d35', whiteSpace: 'nowrap' }}
              >
                + Add Expense
              </motion.button>
            </div>

            {/* Heading */}
            <h1 className="text-4xl md:text-6xl font-mortend font-bold mb-4 text-white leading-tight">
              Money made<br />clear.
            </h1>
            
            {/* Subheading */}
            <p className="text-base md:text-xl font-cascadia text-white/90 mb-10">
              Small moves. Strong future.
            </p>

            {/* Balance Display Card */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="rounded-2xl p-6 md:p-8 w-full md:w-80 backdrop-blur-md border"
              style={{ background: 'rgba(255, 255, 255, 0.12)', border: '1px solid rgba(255, 255, 255, 0.25)' }}
            >
              <p className="text-xs uppercase text-white/80 font-cascadia mb-2 tracking-widest">Your Balance This Month</p>
              <h2 className="text-3xl md:text-5xl font-mortend font-bold text-white">
                ₹{stats.totalSpend.toLocaleString()}
              </h2>
            </motion.div>
          </div>
        </motion.div>

        {/* ============ QUICK ACTION BUTTONS ============ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <motion.button
            whileHover={{ y: -6, boxShadow: '0 15px 40px rgba(130, 56, 235, 0.3)' }}
            className="p-6 rounded-2xl border-2 font-mortend font-bold text-center transition-all hover:shadow-2xl text-lg shadow-lg"
            style={{ background: '#FFF3d1', borderColor: '#8238eb', color: '#300d35' }}
          >
            🏦 Start Saving
          </motion.button>
          <motion.button
            whileHover={{ y: -6, boxShadow: '0 15px 40px rgba(255, 214, 10, 0.35)' }}
            className="p-6 rounded-2xl border-2 font-mortend font-bold text-center transition-all hover:shadow-2xl text-lg shadow-lg"
            style={{ background: '#FFd68a', borderColor: '#FFd68a', color: '#300d35' }}
          >
            📊 Check Spending
          </motion.button>
          <motion.button
            whileHover={{ y: -6, boxShadow: '0 15px 40px rgba(130, 56, 235, 0.3)' }}
            className="p-6 rounded-2xl border-2 font-mortend font-bold text-center transition-all hover:shadow-2xl text-lg shadow-lg"
            style={{ background: '#FFF3d1', borderColor: '#8238eb', color: '#300d35' }}
          >
            📈 Begin Investing
          </motion.button>
        </motion.div>

        {/* ============ MAIN FEATURE CARDS ============ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {/* SAVE CARD */}
          <motion.div
            whileHover={{ y: -8, boxShadow: '0 25px 60px rgba(130, 56, 235, 0.25)' }}
            className="rounded-2xl p-8 shadow-lg border-2 transition-all"
            style={{ background: '#FFF3d1', borderColor: '#8238eb' }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">🏦</span>
              <h3 className="text-2xl font-mortend font-bold" style={{ color: '#300d35' }}>Build your safety net</h3>
            </div>
            
            <div className="rounded-lg p-4 mb-6 border" style={{ background: 'rgba(130, 56, 235, 0.08)', borderColor: 'rgba(130, 56, 235, 0.2)' }}>
              <p className="text-xs font-cascadia mb-1" style={{ color: '#300d35' }}>Total Saved</p>
              <p className="text-3xl font-mortend font-bold" style={{ color: '#8238eb' }}>₹{stats.totalSpend.toLocaleString()}</p>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm font-cascadia font-semibold" style={{ color: '#300d35' }}>Progress to Goal</p>
                <p className="text-sm font-mortend font-bold" style={{ color: '#8238eb' }}>{Math.min(100, Math.round((stats.dailyAverage / 5000) * 100))}%</p>
              </div>
              <div className="h-3 rounded-full overflow-hidden border" style={{ background: 'rgba(130, 56, 235, 0.1)', borderColor: 'rgba(130, 56, 235, 0.2)' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, Math.round((stats.dailyAverage / 5000) * 100))}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                  className="h-full rounded-full shadow-lg"
                  style={{ background: 'linear-gradient(90deg, #8238eb, #FFd68a)' }}
                />
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(130, 56, 235, 0.5)' }}
              className="w-full py-3 text-white font-mortend font-bold rounded-lg hover:shadow-2xl transition-all"
              style={{ background: '#8238eb' }}
            >
              Save smarter →
            </motion.button>
          </motion.div>

          {/* SPEND CARD */}
          <motion.div
            whileHover={{ y: -8, boxShadow: '0 25px 60px rgba(255, 214, 10, 0.3)' }}
            className="rounded-2xl p-8 shadow-lg border-2 transition-all"
            style={{ background: '#FFFBF0', borderColor: '#FFd68a' }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">📊</span>
              <h3 className="text-2xl font-mortend font-bold" style={{ color: '#300d35' }}>Spend without losing control</h3>
            </div>
            
            <div className="rounded-lg p-4 mb-6 border" style={{ background: 'rgba(255, 214, 10, 0.1)', borderColor: 'rgba(255, 214, 10, 0.25)' }}>
              <p className="text-xs font-cascadia mb-1" style={{ color: '#300d35' }}>Monthly Spending</p>
              <p className="text-3xl font-mortend font-bold" style={{ color: '#D4A30E' }}>₹{stats.totalSpend.toLocaleString()}</p>
            </div>

            {/* Category Breakdown - Simple Bars */}
            <div className="space-y-3 mb-6 max-h-24 overflow-y-auto">
              {Object.entries(stats.categoryBreakdown)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 3)
                .map(([category, amount]) => {
                  const percentage = stats.totalSpend > 0 ? (amount / stats.totalSpend) * 100 : 0;
                  return (
                    <div key={category}>
                      <div className="flex justify-between items-center text-xs mb-1">
                        <span className="font-cascadia" style={{ color: '#300d35' }}>{category}</span>
                        <span className="font-mortend font-bold" style={{ color: '#D4A30E' }}>{Math.round(percentage)}%</span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden border" style={{ background: 'rgba(255, 214, 10, 0.1)', borderColor: 'rgba(255, 214, 10, 0.25)' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 0.8, delay: 0.3 }}
                          className="h-full rounded-full shadow-lg"
                          style={{ background: 'linear-gradient(90deg, #FFd68a, #D4A30E)' }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>

            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(255, 214, 10, 0.4)' }}
              className="w-full py-3 font-mortend font-bold rounded-lg hover:shadow-2xl transition-all"
              style={{ background: '#FFd68a', color: '#300d35' }}
            >
              Check spending →
            </motion.button>
          </motion.div>

          {/* INVEST CARD */}
          <motion.div
            whileHover={{ y: -8, boxShadow: '0 25px 60px rgba(130, 56, 235, 0.25)' }}
            className="rounded-2xl p-8 shadow-lg border-2 transition-all"
            style={{ background: '#FFF3d1', borderColor: '#8238eb' }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">📈</span>
              <h3 className="text-2xl font-mortend font-bold" style={{ color: '#300d35' }}>Put your money to work</h3>
            </div>
            
            <div className="rounded-lg p-4 mb-6 border" style={{ background: 'rgba(130, 56, 235, 0.08)', borderColor: 'rgba(130, 56, 235, 0.2)' }}>
              <p className="text-xs font-cascadia mb-1" style={{ color: '#300d35' }}>Portfolio Growth</p>
              <p className="text-3xl font-mortend font-bold" style={{ color: '#8238eb' }}>+{stats.monthChange}%</p>
            </div>

            {/* Mini Chart */}
            <div className="h-16 rounded-lg mb-6 flex items-end justify-around p-2 border" style={{ background: 'rgba(130, 56, 235, 0.05)', borderColor: 'rgba(130, 56, 235, 0.2)' }}>
              {[40, 55, 35, 65, 45, 70].map((height, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ duration: 0.8, delay: 0.3 + i * 0.05 }}
                  className="flex-1 rounded-t mx-1 shadow-lg"
                  style={{ background: 'linear-gradient(180deg, #8238eb, #FFd68a)' }}
                />
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(130, 56, 235, 0.5)' }}
              className="w-full py-3 text-white font-mortend font-bold rounded-lg hover:shadow-2xl transition-all"
              style={{ background: '#8238eb' }}
            >
              Start investing →
            </motion.button>
          </motion.div>
        </motion.div>

        {/* ============ STATS & INSIGHTS ============ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-12 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {/* Daily Average Card */}
          <div className="rounded-2xl p-6 border-2 shadow-lg hover:shadow-2xl transition-all" style={{ background: '#FFF3d1', borderColor: '#8238eb' }}>
            <p className="text-sm font-cascadia mb-2 font-semibold" style={{ color: '#300d35' }}>Daily Spend Average</p>
            <p className="text-5xl font-mortend font-bold" style={{ background: 'linear-gradient(135deg, #8238eb, #300d35)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>₹{stats.dailyAverage.toLocaleString()}</p>
            <p className="text-xs font-cascadia mt-2" style={{ color: '#300d35' }}>Based on {transactions.length} transactions</p>
          </div>

          {/* Health Score */}
          <div className="rounded-2xl p-6 border-2 shadow-lg hover:shadow-2xl transition-all" style={{ background: '#FFFBF0', borderColor: '#FFd68a' }}>
            <p className="text-sm font-cascadia mb-2 font-semibold" style={{ color: '#300d35' }}>Financial Health</p>
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'rgba(255, 214, 10, 0.2)' }} />
                  <circle
                    cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="2"
                    strokeDasharray={`${(stats.healthScore / 100) * 100.53} 100.53`}
                    className="transition-all duration-500 drop-shadow-lg"
                    style={{ color: '#FFd68a' }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-mortend font-bold" style={{ color: '#300d35' }}>{stats.healthScore}%</span>
                </div>
              </div>
              <p className="text-sm font-cascadia font-semibold" style={{ color: '#300d35' }}>
                {stats.healthScore >= 75 ? '🔥 Excellent' : stats.healthScore >= 50 ? '✨ Good' : '💪 Growing'}
              </p>
            </div>
          </div>

          {/* Month Change */}
          <div className="rounded-2xl p-6 border-2 shadow-lg hover:shadow-2xl transition-all" style={{ background: '#FFF3d1', borderColor: '#8238eb' }}>
            <p className="text-sm font-cascadia mb-2 font-semibold" style={{ color: '#300d35' }}>Month Trend</p>
            <p className="text-5xl font-mortend font-bold" style={{ background: 'linear-gradient(135deg, #8238eb, #300d35)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>+{stats.monthChange}%</p>
            <p className="text-xs font-cascadia mt-2" style={{ color: '#300d35' }}>vs previous month</p>
          </div>
        </motion.div>

        {/* ============ AI INSIGHTS ============ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mb-12 rounded-2xl p-8 border-2 shadow-lg hover:shadow-xl transition-all"
          style={{ background: '#FFFBF0', borderColor: '#FFd68a' }}
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-mortend font-bold mb-1" style={{ color: '#300d35' }}>✨ AI Insights</h2>
              <p className="text-sm font-cascadia font-semibold" style={{ color: '#300d35' }}>
                {transactions.length === 0 
                  ? 'Add your first transaction to get personalized insights.' 
                  : 'Click "Generate" to analyze your spending patterns.'}
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(130, 56, 235, 0.5)' }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGenerateInsight}
              disabled={insightLoading}
              className="px-6 py-3 text-white font-mortend font-bold rounded-lg transition-all disabled:opacity-50 shadow-lg"
              style={{ background: '#8238eb' }}
            >
              {insightLoading ? '⏳ Generating...' : '✨ Generate'}
            </motion.button>
          </div>

          {insight && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg p-4 mt-4 border-2 shadow-lg"
              style={{ background: 'rgba(255, 255, 255, 0.7)', borderColor: 'rgba(130, 56, 235, 0.3)' }}
            >
              <p className="font-cascadia font-semibold" style={{ color: '#300d35' }}>{insight}</p>
            </motion.div>
          )}
        </motion.div>

        {/* ============ RECENT ACTIVITY ============ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-mortend font-bold mb-6 flex items-center gap-2" style={{ color: '#300d35' }}>
            <span className="w-2 h-2 rounded-full" style={{ background: '#FFd68a' }}></span>
            Recent Activity
          </h2>
          
          {transactions.length === 0 ? (
            <div className="rounded-2xl p-12 text-center border-2 shadow-lg" style={{ background: '#FFF3d1', borderColor: '#8238eb' }}>
              <div className="text-5xl mb-4">📋</div>
              <p className="text-xl font-mortend font-bold mb-2" style={{ color: '#300d35' }}>No transactions yet</p>
              <p className="text-sm font-cascadia mb-6" style={{ color: '#300d35' }}>Start by adding your first expense to see activity here</p>
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(130, 56, 235, 0.5)' }}
                onClick={() => setShowForm(true)}
                className="px-6 py-3 text-white font-mortend font-bold rounded-lg transition-all shadow-lg"
                style={{ background: '#8238eb' }}
              >
                Add Your First Expense
              </motion.button>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              <AnimatePresence>
                {transactions.slice(0, 8).map((txn, index) => (
                  <motion.div
                    key={txn._id || txn.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.05 }}
                    className="rounded-lg p-4 border-2 hover:border-opacity-100 transition-all flex items-center justify-between group hover:shadow-lg"
                    style={{ background: '#FFFFFF', borderColor: 'rgba(130, 56, 235, 0.15)' }}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center text-xl shadow-lg" style={{ background: 'linear-gradient(135deg, #8238eb, #FFd68a)' }}>
                        {txn.category === 'Food' ? '🍔' :
                         txn.category === 'Transport' ? '🚗' :
                         txn.category === 'Entertainment' ? '🎬' :
                         txn.category === 'Shopping' ? '🛍️' :
                         txn.category === 'Bills' ? '📄' :
                         txn.category === 'Health' ? '🏥' :
                         txn.category === 'Education' ? '📚' : '💳'}
                      </div>
                      <div>
                        <p className="font-mortend font-bold" style={{ color: '#300d35' }}>{txn.title || txn.category}</p>
                        <p className="text-xs font-cascadia" style={{ color: '#300d35' }}>{new Date(txn.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="font-mortend font-bold text-lg" style={{ color: '#8238eb' }}>₹{txn.amount}</p>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          if (confirm('Delete this transaction?')) {
                            handleDeleteTransaction(txn._id || txn.id);
                          }
                        }}
                        className="hover:bg-red-100 p-2 rounded transition-all opacity-0 group-hover:opacity-100"
                        style={{ color: '#dc2626' }}
                        title="Delete"
                      >
                        ✕
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>

        {/* ============ SPENDING OVERVIEW ============ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-mortend font-bold mb-6 flex items-center gap-2" style={{ color: '#300d35' }}>
            <span className="w-2 h-2 rounded-full" style={{ background: '#FFd68a' }}></span>
            Spending Breakdown
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Breakdown */}
            <motion.div
              whileHover={{ y: -4 }}
              className="rounded-2xl p-8 border-2 shadow-lg hover:shadow-2xl transition-all"
              style={{ background: '#FFF3d1', borderColor: '#8238eb' }}
            >
              <h3 className="text-lg font-mortend font-bold mb-6" style={{ color: '#300d35' }}>By Category</h3>
              
              {Object.keys(stats.categoryBreakdown).length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-4xl mb-3">📊</div>
                  <p className="font-cascadia" style={{ color: '#300d35' }}>No spending data yet</p>
                  <p className="text-sm mt-1" style={{ color: '#300d35' }}>Add expenses to see breakdown</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(stats.categoryBreakdown)
                    .sort(([, a], [, b]) => b - a)
                    .map(([category, amount], idx) => {
                      const total = stats.totalSpend;
                      const percentage = total > 0 ? (amount / total) * 100 : 0;
                      return (
                        <motion.div
                          key={category}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.45 + idx * 0.05 }}
                        >
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-cascadia font-bold" style={{ color: '#300d35' }}>{category}</span>
                            <span className="font-mortend font-bold" style={{ color: '#8238eb' }}>₹{amount.toLocaleString()}</span>
                          </div>
                          <div className="h-3 rounded-full overflow-hidden border" style={{ background: 'rgba(130, 56, 235, 0.1)', borderColor: 'rgba(130, 56, 235, 0.2)' }}>
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${percentage}%` }}
                              transition={{ delay: 0.5 + idx * 0.05, duration: 0.8 }}
                              className="h-full rounded-full shadow-lg"
                              style={{ background: 'linear-gradient(90deg, #8238eb, #FFd68a)' }}
                            />
                          </div>
                          <p className="text-xs mt-1 font-cascadia" style={{ color: '#300d35' }}>{Math.round(percentage)}% of total</p>
                        </motion.div>
                      );
                    })}
                </div>
              )}
            </motion.div>

            {/* Weekly Trend */}
            <motion.div
              whileHover={{ y: -4 }}
              className="rounded-2xl p-8 border-2 shadow-lg hover:shadow-2xl transition-all"
              style={{ background: '#FFFBF0', borderColor: '#FFd68a' }}
            >
              <h3 className="text-lg font-mortend font-bold mb-6" style={{ color: '#300d35' }}>Weekly Trend</h3>
              
              <div className="h-40 rounded-lg flex items-end justify-between p-4 gap-2 border" style={{ background: 'rgba(255, 214, 10, 0.05)', borderColor: 'rgba(255, 214, 10, 0.3)' }}>
                {[2500, 3200, 1900, 4100, 2800, 3600, 2200].map((amount, i) => (
                  <motion.div
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${(amount / 4500) * 100}%` }}
                    transition={{ duration: 0.8, delay: 0.5 + i * 0.05 }}
                    className="flex-1 rounded-t-lg hover:shadow-lg transition-all cursor-pointer group relative"
                    style={{ background: `linear-gradient(180deg, ${i % 2 === 0 ? '#FFd68a' : '#8238eb'}, ${i % 2 === 0 ? '#D4A30E' : '#6a1f9f'})` }}
                    title={`₹${amount}`}
                  >
                    <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-mortend font-bold opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: '#300d35' }}>
                      ₹{(amount / 1000).toFixed(1)}k
                    </div>
                  </motion.div>
                ))}
              </div>
              <p className="text-xs mt-4 font-cascadia font-semibold" style={{ color: '#300d35' }}>Last 7 days spending trend</p>
            </motion.div>
          </div>
        </motion.div>

        {/* ============ BANK INTEGRATION ============ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.48 }}
          className="mb-12"
        >
          <EnhancedBankDashboard />
        </motion.div>

        {/* ============ GAMIFICATION ============ */}
        {/* Streaks Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-12"
        >
          <StreakCard streaks={streaks} isLoading={false} />
        </motion.div>

        {/* Achievements & Leaderboard Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* Achievements Panel */}
          <AchievementsPanel achievements={achievements} isLoading={false} />

          {/* Leaderboard Panel */}
          <LeaderboardPanel leaderboard={leaderboard} userRank={1} isLoading={false} />
        </motion.div>
      </div>

      {/* Transaction Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            style={{ background: 'rgba(48, 13, 53, 0.4)', backdropFilter: 'blur(4px)' }}
            onClick={() => setShowForm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <TransactionForm
                onSubmit={handleAddTransaction}
                onClose={() => setShowForm(false)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Kash AI Floating Bubble */}
      <KashAI
        insight={insight}
        isLoading={insightLoading}
        onGenerate={handleGenerateInsight}
      />
    </div>
  );
}