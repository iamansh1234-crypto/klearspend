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

    // Aggregate all badges from user streaks
    const achievements = streaks.reduce((acc: any[], streak) => {
      if (streak.badges && Array.isArray(streak.badges)) {
        return [
          ...acc,
          ...streak.badges.map((badge) => ({
            ...badge,
            type: streak.type,
          })),
        ];
      }
      return acc;
    }, []);

    return NextResponse.json(achievements || [], { status: 200 });
  } catch (error: any) {
    console.error('Get achievements error:', error);
    return NextResponse.json([], { status: 200 });
  }
}
