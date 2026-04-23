import Transaction from '@/models/Transaction';
import { ITransaction } from '@/models/Transaction';
import { Types } from 'mongoose';

export interface BaselineMetrics {
  [category: string]: {
    average: number;
    stdDev: number;
    min: number;
    max: number;
    rollingAvg30Days: number; // Last 30 days average
  };
}

export interface AnomalyDetectionResult {
  category: string;
  currentValue: number;
  baseline: number;
  stdDev: number;
  zScore: number; // Z-score for anomaly detection
  isAnomaly: boolean; // |Z-score| > 2
  variance: number; // percentage change
}

/**
 * Phase 1: Deterministic Logic - Rule-based income detection
 * Detects if a transaction is likely income based on:
 * - Amount (typically higher)
 * - Frequency (less frequent than expenses)
 * - Category (Invest category can indicate income)
 */
export async function detectIncomeTransactions(userId: string, days: number = 90) {
  const dateThreshold = new Date();
  dateThreshold.setDate(dateThreshold.getDate() - days);

  const transactions = await Transaction.find({
    userId: new Types.ObjectId(userId),
    date: { $gte: dateThreshold },
  }).sort({ date: -1 });

  const incomeTransactions = transactions.filter((tx: ITransaction) => {
    // Rule 1: Category is Invest (explicit income)
    if (tx.category === 'Invest') return true;

    // Rule 2: Large amount and low frequency pattern
    const amount = tx.amount;
    const avgExpense = transactions
      .filter((t: ITransaction) => t.category !== 'Invest')
      .reduce((sum, t: ITransaction) => sum + t.amount, 0) / Math.max(1, transactions.filter((t: ITransaction) => t.category !== 'Invest').length);

    if (amount > avgExpense * 2 && tx.category === 'Other') return true;

    return false;
  });

  return incomeTransactions;
}

/**
 * Phase 1: Deterministic Logic - Calculate baseline metrics
 * Simple rolling averages for each spending category
 */
export async function calculateBaselineMetrics(
  userId: string,
  lookbackDays: number = 90
): Promise<BaselineMetrics> {
  const dateThreshold = new Date();
  dateThreshold.setDate(dateThreshold.getDate() - lookbackDays);

  const transactions = await Transaction.find({
    userId: new Types.ObjectId(userId),
    date: { $gte: dateThreshold },
    category: { $ne: 'Invest' }, // Exclude income
  }).sort({ date: -1 });

  const metrics: BaselineMetrics = {};

  // Group by category
  const byCategory: Record<string, number[]> = {};
  transactions.forEach((tx: ITransaction) => {
    if (!byCategory[tx.category]) byCategory[tx.category] = [];
    byCategory[tx.category].push(tx.amount);
  });

  // Calculate stats for each category
  Object.entries(byCategory).forEach(([category, amounts]) => {
    const average = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const variance = amounts.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);

    // 30-day rolling average
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recent = transactions.filter(
      (tx: ITransaction) => tx.category === category && new Date(tx.date) >= thirtyDaysAgo
    );
    const rollingAvg30Days = recent.length > 0
      ? recent.reduce((sum, tx: ITransaction) => sum + tx.amount, 0) / recent.length
      : average;

    metrics[category] = {
      average,
      stdDev,
      min: Math.min(...amounts),
      max: Math.max(...amounts),
      rollingAvg30Days,
    };
  });

  return metrics;
}

/**
 * Phase 2: ML/AI Layer - Anomaly detection using Z-score
 * Detects unusual spending patterns for each category
 */
export async function detectAnomalies(
  userId: string,
  lookbackDays: number = 90,
  zScoreThreshold: number = 2
): Promise<AnomalyDetectionResult[]> {
  const dateThreshold = new Date();
  dateThreshold.setDate(dateThreshold.getDate() - lookbackDays);

  const transactions = await Transaction.find({
    userId: new Types.ObjectId(userId),
    date: { $gte: dateThreshold },
    category: { $ne: 'Invest' },
  }).sort({ date: -1 });

  const metrics = await calculateBaselineMetrics(userId, lookbackDays);

  // Get most recent transaction per category to check for anomalies
  const recentByCategory: Record<string, ITransaction> = {};
  transactions.forEach((tx: ITransaction) => {
    if (!recentByCategory[tx.category]) {
      recentByCategory[tx.category] = tx;
    }
  });

  const anomalies: AnomalyDetectionResult[] = [];

  Object.entries(recentByCategory).forEach(([category, transaction]) => {
    const baseline = metrics[category];
    if (!baseline) return;

    const zScore = (transaction.amount - baseline.average) / Math.max(baseline.stdDev, 1);
    const variance = ((transaction.amount - baseline.average) / baseline.average) * 100;

    if (Math.abs(zScore) > zScoreThreshold) {
      anomalies.push({
        category,
        currentValue: transaction.amount,
        baseline: baseline.average,
        stdDev: baseline.stdDev,
        zScore,
        isAnomaly: true,
        variance,
      });
    }
  });

  return anomalies;
}

/**
 * Phase 1: Deterministic Logic - Rule-based income detection for current month
 */
export async function detectMonthlyIncomeSpike(userId: string) {
  const now = new Date();
  const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const incomeThisMonth = await Transaction.aggregate([
    {
      $match: {
        userId: new Types.ObjectId(userId),
        date: { $gte: currentMonth },
        category: 'Invest',
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
  ]);

  const incomeLastMonth = await Transaction.aggregate([
    {
      $match: {
        userId: new Types.ObjectId(userId),
        date: { $gte: lastMonth, $lt: currentMonth },
        category: 'Invest',
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' },
      },
    },
  ]);

  const thisMonthTotal = incomeThisMonth[0]?.total || 0;
  const lastMonthTotal = incomeLastMonth[0]?.total || 0;

  return {
    thisMonth: thisMonthTotal,
    lastMonth: lastMonthTotal,
    variance: lastMonthTotal > 0 ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 : 0,
    hasSpike: thisMonthTotal > 0 && lastMonthTotal > 0 && thisMonthTotal > lastMonthTotal * 1.2,
  };
}

/**
 * Phase 1: Threshold-based spending alerts
 * Detects when spending.exceeds configurable thresholds
 */
export async function detectThresholdBreaches(
  userId: string,
  thresholds: Record<string, number> = {}
) {
  const now = new Date();
  const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const spendingByCategory = await Transaction.aggregate([
    {
      $match: {
        userId: new Types.ObjectId(userId),
        date: { $gte: currentMonth },
        category: { $ne: 'Invest' },
      },
    },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
      },
    },
  ]);

  const breaches = [];
  const defaultThresholds: Record<string, number> = {
    Food: 10000,
    Transport: 5000,
    Shopping: 15000,
    Entertainment: 8000,
    Utilities: 5000,
    Health: 3000,
    Education: 5000,
    Rent: 50000,
    Other: 5000,
  };

  const finalThresholds = { ...defaultThresholds, ...thresholds };

  spendingByCategory.forEach((item: any) => {
    const threshold = finalThresholds[item._id] || 5000;
    if (item.total > threshold) {
      breaches.push({
        category: item._id,
        current: item.total,
        threshold,
        exceeded: item.total - threshold,
        variance: ((item.total - threshold) / threshold) * 100,
      });
    }
  });

  return breaches;
}

/**
 * Phase 2: Spending trend analysis
 * Detects if spending is increasing/decreasing in a category
 */
export async function analyzeTrends(userId: string, category: string, months: number = 3) {
  const monthlyData = [];

  for (let i = months - 1; i >= 0; i--) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - i);
    startDate.setDate(1);

    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);
    endDate.setDate(0);

    const total = await Transaction.aggregate([
      {
        $match: {
          userId: new Types.ObjectId(userId),
          category,
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
        },
      },
    ]);

    monthlyData.push({
      month: startDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      amount: total[0]?.total || 0,
    });
  }

  // Simple trend: calculate slope
  const trend = monthlyData[monthlyData.length - 1].amount - monthlyData[0].amount;
  const trendPercent = monthlyData[0].amount > 0
    ? (trend / monthlyData[0].amount) * 100
    : 0;

  return {
    data: monthlyData,
    trend: trend > 0 ? 'increasing' : trend < 0 ? 'decreasing' : 'stable',
    trendPercent,
    momentum: trend > 0 ? 'upward' : trend < 0 ? 'downward' : 'neutral',
  };
}
