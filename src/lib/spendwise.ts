import Transaction from '@/models/Transaction';
import SpendWiseAlert from '@/models/SpendWiseAlert';
import { Types } from 'mongoose';

// Impulsive spending categories
const IMPULSIVE_CATEGORIES = [
  'Food',        // Food delivery
  'Entertainment', // Gaming, streaming, movies
  'Shopping',    // Non-essential purchases
];

/**
 * Detect wasteful spending patterns
 * Compares last 7 days with previous 7 days
 * Flags if there's >30% increase
 */
export async function detectWasteSpending(userId: string) {
  try {
    const now = new Date();
    const last7DaysStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const prev7DaysStart = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const prev7DaysEnd = last7DaysStart;

    // Get transactions for both periods
    const last7Days = await Transaction.find({
      userId: new Types.ObjectId(userId),
      date: { $gte: last7DaysStart, $lte: now },
      category: { $in: IMPULSIVE_CATEGORIES },
    });

    const prev7Days = await Transaction.find({
      userId: new Types.ObjectId(userId),
      date: { $gte: prev7DaysStart, $lt: prev7DaysEnd },
      category: { $in: IMPULSIVE_CATEGORIES },
    });

    // Group by category
    const groupByCategory = (transactions: any[]) => {
      return transactions.reduce((acc, t) => {
        if (!acc[t.category]) acc[t.category] = [];
        acc[t.category].push(t);
        return acc;
      }, {} as Record<string, any[]>);
    };

    const last7ByCategory = groupByCategory(last7Days);
    const prev7ByCategory = groupByCategory(prev7Days);

    const alerts = [];

    for (const category of IMPULSIVE_CATEGORIES) {
      const last7Amount = last7ByCategory[category]?.reduce((sum, t) => sum + t.amount, 0) || 0;
      const prev7Amount = prev7ByCategory[category]?.reduce((sum, t) => sum + t.amount, 0) || 0;

      // Calculate percentage change
      const percentageChange = prev7Amount === 0 ? (last7Amount > 0 ? 100 : 0) : ((last7Amount - prev7Amount) / prev7Amount) * 100;

      // If spending increased by >30%
      if (percentageChange > 30 && last7Amount > 0) {
        const impactAmount = (last7Amount - prev7Amount) * 0.5; // Use 50% of extra as investment potential
        const trend = last7Amount > prev7Amount ? 'up' : last7Amount < prev7Amount ? 'down' : 'stable';

        const categoryName = category.toLowerCase().replace(' ', '_');
        let nudgeMessage = '';

        if (category === 'Food') {
          nudgeMessage = `You spent ₹${Math.round(last7Amount)} on food this week vs ₹${Math.round(prev7Amount)} last week 🍔. That's ₹${Math.round(last7Amount - prev7Amount)} extra! If you invested ₹${Math.round(impactAmount)}, it could become ₹${Math.round(impactAmount * 1.12)} in 6 months with a safe index fund.`;
        } else if (category === 'Entertainment') {
          nudgeMessage = `Gaming & entertainment spending jumped to ₹${Math.round(last7Amount)} 🎮. You could invest ₹${Math.round(impactAmount)} instead and watch it grow to ₹${Math.round(impactAmount * 1.15)} in 6 months!`;
        } else if (category === 'Shopping') {
          nudgeMessage = `Shopping spree detected: ₹${Math.round(last7Amount)} this week 🛍️. What if you invested ₹${Math.round(impactAmount)} instead? Potential growth: ₹${Math.round(impactAmount * 1.25)} in 6 months!`;
        }

        // Save alert
        const alert = await SpendWiseAlert.create({
          userId: new Types.ObjectId(userId),
          category: categoryName,
          weeklyAmount: last7Amount,
          lastWeekAmount: prev7Amount,
          trend,
          impactAmount,
          nudgeMessage,
          dismissed: false,
        });

        alerts.push(alert);
      }
    }

    return { success: true, alerts, totalWasteDetected: alerts.reduce((sum, a) => sum + a.impactAmount, 0) };
  } catch (error) {
    console.error('Error detecting waste spending:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Get active (non-dismissed) alerts for user
 */
export async function getActiveAlerts(userId: string) {
  try {
    const alerts = await SpendWiseAlert.find({
      userId: new Types.ObjectId(userId),
      dismissed: false,
    }).sort({ timestamp: -1 }).limit(10);

    return { success: true, alerts };
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Dismiss an alert
 */
export async function dismissAlert(alertId: string) {
  try {
    const alert = await SpendWiseAlert.findByIdAndUpdate(
      alertId,
      { dismissed: true, dismissed_at: new Date() },
      { new: true }
    );

    return { success: true, alert };
  } catch (error) {
    console.error('Error dismissing alert:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Generate investment projections for a given amount and risk level
 */
export function generateInvestmentProjections(amount: number, riskLevel: 'low' | 'medium' | 'high') {
  const returns = {
    low: 0.12,      // 12% annual
    medium: 0.15,   // 15% annual
    high: 0.25,     // 25% annual
  };

  const rate = returns[riskLevel];

  return {
    sixMonth: Math.round(amount * (1 + rate / 2)),
    oneYear: Math.round(amount * (1 + rate)),
    twoYear: Math.round(amount * Math.pow(1 + rate, 2)),
    actualGain: {
      sixMonth: Math.round(amount * (rate / 2)),
      oneYear: Math.round(amount * rate),
      twoYear: Math.round(amount * (Math.pow(1 + rate, 2) - 1)),
    },
  };
}

/**
 * Get beginner-friendly investment suggestions
 */
export async function getInvestmentSuggestions() {
  try {
    // Get from database or return hardcoded beginner stocks
    const suggestions = [
      {
        symbolOrName: 'Nifty 50 Index Fund',
        currentPrice: 19500,
        trend: 'up' as const,
        riskLevel: 'low' as const,
        explanation: 'Top 50 companies in India. Diversified & stable.',
        sixMonthReturn: 12,
        oneYearReturn: 12,
        category: 'index-fund' as const,
        beginner_friendly: true,
        description: 'The safest way to start investing. Spread your risk across 50 companies.',
      },
      {
        symbolOrName: 'TCS (Tata Consultancy Services)',
        currentPrice: 3850,
        trend: 'up' as const,
        riskLevel: 'low' as const,
        explanation: 'India\'s largest IT company. Stable & established.',
        sixMonthReturn: 15,
        oneYearReturn: 15,
        category: 'blue-chip' as const,
        beginner_friendly: true,
        description: 'The backbone of Indian tech. Great for beginners.',
      },
      {
        symbolOrName: 'Reliance Industries',
        currentPrice: 2850,
        trend: 'up' as const,
        riskLevel: 'low' as const,
        explanation: 'Energy & diversified conglomerate. Rising oil prices fuel growth.',
        sixMonthReturn: 14,
        oneYearReturn: 14,
        category: 'blue-chip' as const,
        beginner_friendly: true,
        description: 'Largest company by market cap. Very stable.',
      },
      {
        symbolOrName: 'Infosys',
        currentPrice: 1580,
        trend: 'up' as const,
        riskLevel: 'low' as const,
        explanation: 'Tech services leader. Steady international demand.',
        sixMonthReturn: 13,
        oneYearReturn: 13,
        category: 'blue-chip' as const,
        beginner_friendly: true,
        description: 'Another IT giant. Low risk, steady returns.',
      },
      {
        symbolOrName: 'HDFC Bank',
        currentPrice: 1680,
        trend: 'down' as const,
        riskLevel: 'low' as const,
        explanation: 'Private sector bank. Strong financial position.',
        sixMonthReturn: 11,
        oneYearReturn: 11,
        category: 'blue-chip' as const,
        beginner_friendly: true,
        description: 'Largest private bank. Safe & reliable.',
      },
      {
        symbolOrName: 'Bajaj Auto',
        currentPrice: 8500,
        trend: 'up' as const,
        riskLevel: 'medium' as const,
        explanation: 'Auto sector growth. Rising two-wheeler demand.',
        sixMonthReturn: 18,
        oneYearReturn: 18,
        category: 'growth' as const,
        beginner_friendly: true,
        description: 'More growth potential. Slightly higher risk.',
      },
    ];

    return { success: true, suggestions };
  } catch (error) {
    console.error('Error fetching suggestions:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export default {
  detectWasteSpending,
  getActiveAlerts,
  dismissAlert,
  generateInvestmentProjections,
  getInvestmentSuggestions,
};
