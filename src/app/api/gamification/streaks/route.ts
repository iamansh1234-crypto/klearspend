import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { connectDB } from '@/lib/mongodb';
import UserStreak from '@/models/UserStreak';
import { authOptions } from '@/lib/auth';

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

    const streaks = await UserStreak.find({ userId: session.user.id });

    return NextResponse.json(streaks || [], { status: 200 });
  } catch (error: any) {
    console.error('Get streaks error:', error);
    // Return mock streaks on error
    return NextResponse.json([
      {
        type: 'smart-saver',
        currentCount: 0,
        badges: [],
      },
      {
        type: 'investor',
        currentCount: 0,
        badges: [],
      },
      {
        type: 'learner',
        currentCount: 0,
        badges: [],
      },
    ], { status: 200 });
  }
}
