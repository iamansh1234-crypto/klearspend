import { NextRequest, NextResponse } from 'next/server';
import { generateInvestmentProjections } from '@/lib/spendwise';
import connectDB from '@/lib/mongodb';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { amount, riskLevel } = body;

    if (!amount || !riskLevel) {
      return NextResponse.json(
        { error: 'amount and riskLevel are required' },
        { status: 400 }
      );
    }

    if (!['low', 'medium', 'high'].includes(riskLevel)) {
      return NextResponse.json(
        { error: 'riskLevel must be one of: low, medium, high' },
        { status: 400 }
      );
    }

    const projections = generateInvestmentProjections(amount, riskLevel);

    return NextResponse.json({
      success: true,
      amount,
      riskLevel,
      projections,
    });
  } catch (error) {
    console.error('Error in POST /api/spendwise/simulator:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
