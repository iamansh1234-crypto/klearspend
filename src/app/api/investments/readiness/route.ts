import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/mongodb';
import InvestmentReadiness from '@/models/InvestmentReadiness';
import Transaction from '@/models/Transaction';
import { generateInvestmentNarrative } from '@/lib/gemini';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    let readiness = await InvestmentReadiness.findOne({ userId: session.user.id });

    if (!readiness) {
      // Create new readiness record
      readiness = new InvestmentReadiness({
        userId: session.user.id,
        readinessScore: 0,
        readinessSignal: 'Early',
      });
    }

    return NextResponse.json({ readiness }, { status: 200 });
  } catch (error) {
    console.error('Error fetching investment readiness:', error);
    return NextResponse.json(
      { error: 'Failed to fetch investment readiness' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    // Fetch transaction data for analysis
    const now = new Date();
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());

    const transactions = await Transaction.find({
      userId: session.user.id,
      date: { $gte: threeMonthsAgo },
    }).sort({ date: -1 });

    // Calculate metrics
    const monthlyData: Record<string, { expenses: number; income: number }> = {};

    transactions.forEach((tx) => {
      const monthKey = tx.date.toISOString().substring(0, 7); // YYYY-MM
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { expenses: 0, income: 0 };
      }

      if (tx.category === 'Invest') {
        monthlyData[monthKey].income += tx.amount;
      } else {
        monthlyData[monthKey].expenses += tx.amount;
      }
    });

    const months = Object.keys(monthlyData).sort();
    const monthlyExpenses = months.map((m) => monthlyData[m].expenses);
    const monthlyIncome = months.map((m) => monthlyData[m].income);

    // Calculate consistency scores
    const incomeConsistency = calculateConsistency(monthlyIncome);
    const expenseVariability = calculateVariability(monthlyExpenses);
    const expenseDiscipline = Math.max(0, 100 - expenseVariability);

    const currentMonth = monthlyData[months[months.length - 1]] || { expenses: 0, income: 0 };
    const monthlySurplus = currentMonth.income - currentMonth.expenses;
    const surplusStability = monthlySurplus > 0 ? Math.min(100, 50 + incomeConsistency / 2) : 20;

    // Calculate overall readiness score
    const readinessScore = Math.round(
      (incomeConsistency * 0.35 + surplusStability * 0.35 + expenseDiscipline * 0.3) / 100
    );

    // Determine signal
    let readinessSignal: 'Ready' | 'Developing' | 'Early' | 'Not Ready';
    if (readinessScore >= 80) readinessSignal = 'Ready';
    else if (readinessScore >= 60) readinessSignal = 'Developing';
    else if (readinessScore >= 40) readinessSignal = 'Early';
    else readinessSignal = 'Not Ready';

    // Generate narrative
    const narrative = await generateInvestmentNarrative({
      incomeConsistency,
      surplusStability,
      expenseDiscipline,
      readinessScore,
      monthlySurplus,
      monthlyExpenses: currentMonth.expenses,
    });

    // Update or create record
    const readiness = await InvestmentReadiness.findOneAndUpdate(
      { userId: session.user.id },
      {
        incomeConsistency: Math.round(incomeConsistency),
        surplusStability: Math.round(surplusStability),
        expenseDiscipline: Math.round(expenseDiscipline),
        readinessScore: Math.round(readinessScore),
        readinessSignal,
        monthlyIncome: currentMonth.income,
        monthlyExpenses: currentMonth.expenses,
        monthlySurplus,
        expenseHistory: months.map((m) => ({
          month: new Date(m + '-01'),
          amount: monthlyData[m].expenses,
        })),
        incomeHistory: months.map((m) => ({
          month: new Date(m + '-01'),
          amount: monthlyData[m].income,
        })),
        narrative,
        lastUpdated: new Date(),
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ readiness }, { status: 200 });
  } catch (error) {
    console.error('Error calculating investment readiness:', error);
    return NextResponse.json(
      { error: 'Failed to calculate investment readiness' },
      { status: 500 }
    );
  }
}

function calculateConsistency(values: number[]): number {
  if (values.length === 0) return 0;
  if (values.length === 1) return 50;

  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const variance =
    values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);

  // Convert std dev to consistency score (lower std dev = higher consistency)
  const coefficientOfVariation = avg > 0 ? (stdDev / avg) * 100 : 100;
  return Math.max(0, 100 - coefficientOfVariation);
}

function calculateVariability(values: number[]): number {
  if (values.length === 0) return 0;
  if (values.length === 1) return 30;

  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const variance =
    values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);

  // Convert std dev to variability percentage
  const coefficientOfVariation = avg > 0 ? (stdDev / avg) * 100 : 0;
  return Math.min(100, Math.max(0, coefficientOfVariation));
}
