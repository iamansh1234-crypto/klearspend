import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import AggregatedTransaction from '@/models/AggregatedTransaction';

/**
 * GET /api/bank/transactions
 * Fetch aggregated transactions with filtering and analytics
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const limit = parseInt(searchParams.get('limit') || '100', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    await connectDB();

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Build query
    const query: any = {
      userId: user._id,
      transactionType: 'DEBIT', // Only show spending
    };

    if (category) {
      query.category = category;
    }

    if (startDate || endDate) {
      query.bankTransactionDate = {};
      if (startDate) {
        query.bankTransactionDate.$gte = new Date(startDate);
      }
      if (endDate) {
        query.bankTransactionDate.$lte = new Date(endDate);
      }
    }

    // Fetch transactions
    const transactions = await AggregatedTransaction.find(query)
      .sort({ bankTransactionDate: -1 })
      .limit(limit)
      .skip(offset)
      .populate('bankAccountId', 'bankName');

    // Fetch total count
    const total = await AggregatedTransaction.countDocuments(query);

    // Calculate analytics
    const analytics = await AggregatedTransaction.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          average: { $avg: '$amount' },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const totalSpent = transactions.reduce((sum, txn) => sum + txn.amount, 0);

    return NextResponse.json(
      {
        success: true,
        transactions: transactions.map(txn => ({
          _id: txn._id,
          merchant: txn.merchant,
          amount: txn.amount,
          category: txn.category,
          categoryConfidence: txn.categoryConfidence,
          date: txn.bankTransactionDate,
          narration: txn.narration,
          bankName: (txn.bankAccountId as any)?.bankName,
        })),
        pagination: {
          total,
          limit,
          offset,
          pages: Math.ceil(total / limit),
        },
        analytics: {
          byCategory: analytics.map(item => ({
            category: item._id,
            total: item.total,
            count: item.count,
            average: Math.round(item.average),
            percentage: Math.round((item.total / totalSpent) * 100),
          })),
          totalSpent,
          transactionCount: transactions.length,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[GET_TRANSACTIONS]', error);
    return NextResponse.json(
      {
        error: error.message || 'Failed to fetch transactions',
      },
      { status: 500 }
    );
  }
}
