import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { connectDB } from '@/lib/mongodb';
import Transaction from '@/models/Transaction';
import { authOptions } from '@/lib/auth';
import { z } from 'zod';

// Validation schema for transaction input
const TransactionSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  amount: z.number().positive('Amount must be positive'),
  category: z.enum(['Food', 'Transport', 'Shopping', 'Entertainment', 'Utilities', 'Health', 'Education', 'Other', 'Invest', 'Rent']),
  merchant: z.string().optional(),
  mode: z.enum(['Cash', 'Card', 'UPI', 'Bank Transfer', 'Wallet']),
  description: z.string().optional(),
  date: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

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

    const { searchParams } = new URL(req.url);
    const month = searchParams.get('month');
    const year = searchParams.get('year');

    let query: any = { userId: session.user.id };

    // Filter by month and year if provided
    if (month && year) {
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59, 999);

      query.date = {
        $gte: startDate,
        $lte: endDate,
      };
    }

    const transactions = await Transaction.find(query).sort({ date: -1 });
    
    // Ensure we always return an array
    const result = Array.isArray(transactions) ? transactions : [];

    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    console.error('Get transactions error:', error);
    // Return empty array on error to prevent frontend crashes
    return NextResponse.json([], { status: 200 });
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

    const body = await req.json();

    // Validate request body
    const validatedData = TransactionSchema.parse(body);

    await connectDB();

    // Create new transaction
    const transaction = new Transaction({
      userId: session.user.id,
      ...validatedData,
      date: validatedData.date ? new Date(validatedData.date) : new Date(),
      isManual: true,
    });

    await transaction.save();

    return NextResponse.json(transaction, { status: 201 });
  } catch (error: any) {
    console.error('Create transaction error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
