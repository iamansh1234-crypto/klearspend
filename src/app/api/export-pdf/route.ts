import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { connectDB } from '@/lib/mongodb';
import Transaction from '@/models/Transaction';
import User from '@/models/User';
import { authOptions } from '@/lib/auth';
import { getStartOfMonth, getEndOfMonth, getMonthName } from '@/utils/calculations';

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

    // Fetch user data
    const user = await User.findById(session.user.id);

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Fetch current month transactions
    const currentStart = getStartOfMonth();
    const currentEnd = getEndOfMonth();

    const transactions = await Transaction.find({
      userId: session.user.id,
      date: {
        $gte: currentStart,
        $lte: currentEnd,
      },
    }).sort({ date: -1 });

    // Calculate metrics
    const totalSpend = transactions.reduce((sum, txn) => sum + txn.amount, 0);
    const categoryBreakdown: Record<string, number> = {};
    
    transactions.forEach((txn) => {
      const category = txn.category || 'Other';
      categoryBreakdown[category] = (categoryBreakdown[category] || 0) + txn.amount;
    });

    // Get health score (from user or calculate)
    const healthScore = user.financialPersona?.score || 75;

    // Return PDF data as JSON (client will generate PDF)
    const pdfData = {
      userName: user.name,
      month: getMonthName(),
      totalSpend,
      categoryBreakdown,
      transactions: transactions.map(txn => ({
        _id: txn._id,
        title: txn.title,
        amount: txn.amount,
        category: txn.category,
        date: txn.date,
      })),
      healthScore,
    };

    return NextResponse.json(pdfData, {
      status: 200,
      headers: {
        'Content-Disposition': `attachment; filename="SpendDNA_${getMonthName().replace(' ', '_')}.pdf"`,
      },
    });
  } catch (error: any) {
    console.error('Export PDF error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to export PDF' },
      { status: 500 }
    );
  }
}
