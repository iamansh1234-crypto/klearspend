import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { connectDB } from '@/lib/mongodb';
import Transaction from '@/models/Transaction';
import Insight from '@/models/Insight';
import { authOptions } from '@/lib/auth';
import { generateInsight, transformTransactionsToSpendingData } from '@/lib/gemini';
import { getStartOfMonth, getEndOfMonth, getStartOfPreviousMonth, getEndOfPreviousMonth } from '@/utils/calculations';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectDB();

    // Fetch recent insights
    const insights = await Insight.find({ userId: session.user.id })
      .sort({ generatedAt: -1 })
      .limit(5);

    return NextResponse.json(insights, { status: 200 });
  } catch (error: any) {
    console.error('Get insights error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectDB();

    // Fetch current month transactions
    const currentStart = getStartOfMonth();
    const currentEnd = getEndOfMonth();

    const currentTransactions = await Transaction.find({
      userId: session.user.id,
      date: {
        $gte: currentStart,
        $lte: currentEnd,
      },
    });

    // Fetch previous month transactions for comparison
    const prevStart = getStartOfPreviousMonth();
    const prevEnd = getEndOfPreviousMonth();

    const prevTransactions = await Transaction.find({
      userId: session.user.id,
      date: {
        $gte: prevStart,
        $lte: prevEnd,
      },
    });

    const previousTotalSpend = prevTransactions.reduce((sum, txn) => sum + txn.amount, 0);

    // Transform data for Gemini
    const spendingData = transformTransactionsToSpendingData(currentTransactions, previousTotalSpend);

    // Generate insight using Gemini
    const message = await generateInsight(spendingData);

    // Save insight to database
    const insight = new Insight({
      userId: session.user.id,
      message,
      type: 'spending',
      isRead: false,
    });

    await insight.save();

    return NextResponse.json(insight, { status: 201 });
  } catch (error: any) {
    console.error('Generate insight error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate insight' },
      { status: 500 }
    );
  }
}
