import { Transaction } from '@/types';

export interface FinancialMetrics {
  totalSpend: number;
  dailyAverage: number;
  categoryBreakdown: Record<string, number>;
  monthChange: number; // percentage
  healthScore: number; // 0-100
}

export function calculateFinancialMetrics(
  currentTransactions: Transaction[],
  previousTransactions: Transaction[] = []
): FinancialMetrics {
  // Calculate current month spend
  const totalSpend = currentTransactions.reduce((sum, txn) => sum + txn.amount, 0);

  // Calculate category breakdown
  const categoryBreakdown: Record<string, number> = {};
  currentTransactions.forEach((txn) => {
    const category = txn.category || 'Other';
    categoryBreakdown[category] = (categoryBreakdown[category] || 0) + txn.amount;
  });

  // Calculate daily average
  const daysWithTransactions = new Set(
    currentTransactions.map((txn) => new Date(txn.date).toDateString())
  ).size;
  const dailyAverage = daysWithTransactions > 0 ? Math.round(totalSpend / daysWithTransactions) : 0;

  // Calculate month-over-month change
  const previousTotalSpend = previousTransactions.reduce((sum, txn) => sum + txn.amount, 0);
  const monthChange =
    previousTotalSpend > 0
      ? Math.round(((totalSpend - previousTotalSpend) / previousTotalSpend) * 100)
      : 0;

  // Calculate financial health score (0-100)
  const healthScore = calculateHealthScore(totalSpend, categoryBreakdown, currentTransactions.length);

  return {
    totalSpend,
    dailyAverage,
    categoryBreakdown,
    monthChange,
    healthScore,
  };
}

export function calculateHealthScore(
  totalSpend: number,
  categoryBreakdown: Record<string, number>,
  transactionCount: number
): number {
  let score = 50; // Base score

  // Criteria:
  // 1. Transaction tracking discipline (+20 for good logging)
  if (transactionCount >= 20) score += 10;
  else if (transactionCount >= 10) score += 5;

  // 2. Spending limits check (+15 for moderate spending)
  if (totalSpend < 30000) score += 15; // Excellent
  else if (totalSpend < 50000) score += 10; // Good
  else if (totalSpend < 75000) score += 5; // Fair
  // else lower score for high spending

  // 3. Category diversification (+15)
  const categoryCount = Object.keys(categoryBreakdown).length;
  if (categoryCount >= 5) score += 15;
  else if (categoryCount >= 3) score += 10;

  // 4. Essential vs Discretionary ratio check (+15)
  const essentialCategories = ['Food', 'Utilities', 'Transport', 'Health', 'Education', 'Rent'];
  const essentialSpend = essentialCategories.reduce(
    (sum, cat) => sum + (categoryBreakdown[cat] || 0),
    0
  );
  const essentialRatio = totalSpend > 0 ? essentialSpend / totalSpend : 0;

  if (essentialRatio >= 0.6 && essentialRatio <= 0.8) score += 15; // Balanced
  else if (essentialRatio >= 0.5 && essentialRatio < 0.9) score += 10;

  // 5. Investment/Savings category check (+10)
  if (categoryBreakdown['Invest']) score += 10;

  return Math.min(100, Math.max(0, score));
}

export function getHealthStatus(score: number): 'Excellent' | 'Good' | 'Fair' | 'Poor' {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Fair';
  return 'Poor';
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function getMonthName(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function getStartOfMonth(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function getEndOfMonth(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

export function getStartOfPreviousMonth(date: Date = new Date()): Date {
  const previousMonth = new Date(date);
  previousMonth.setMonth(previousMonth.getMonth() - 1);
  return getStartOfMonth(previousMonth);
}

export function getEndOfPreviousMonth(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth(), 0, 23, 59, 59, 999);
}
