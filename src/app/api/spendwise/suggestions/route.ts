import { NextRequest, NextResponse } from 'next/server';
import { getInvestmentSuggestions, generateInvestmentProjections } from '@/lib/spendwise';
import connectDB from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const result = await getInvestmentSuggestions();

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      suggestions: result.suggestions,
      count: result.suggestions?.length || 0,
    });
  } catch (error) {
    console.error('Error in GET /api/spendwise/suggestions:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
