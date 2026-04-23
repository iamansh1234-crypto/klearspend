import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/mongodb';
import InvestmentPortfolio from '@/models/InvestmentPortfolio';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    let portfolio = await InvestmentPortfolio.findOne({ userId: session.user.id });

    if (!portfolio) {
      // Create new portfolio record
      portfolio = new InvestmentPortfolio({
        userId: session.user.id,
        totalPortfolioValue: 0,
        assets: [],
      });
      await portfolio.save();
    }

    return NextResponse.json({ portfolio }, { status: 200 });
  } catch (error) {
    console.error('Error fetching portfolio:', error);
    return NextResponse.json(
      { error: 'Failed to fetch portfolio' },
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

    const body = await request.json();
    await connectDB();

    const portfolio = await InvestmentPortfolio.findOneAndUpdate(
      { userId: session.user.id },
      {
        ...body,
        lastSyncedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ portfolio }, { status: 200 });
  } catch (error) {
    console.error('Error updating portfolio:', error);
    return NextResponse.json(
      { error: 'Failed to update portfolio' },
      { status: 500 }
    );
  }
}
