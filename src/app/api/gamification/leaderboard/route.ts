import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import UserStreak from '@/models/UserStreak';
import User from '@/models/User';

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'smart-saver';

    // Get top streaks by type
    const topStreaks = await UserStreak.find({ type })
      .sort({ currentCount: -1 })
      .limit(10)
      .populate('userId', 'name email avatar');

    const leaderboard = topStreaks.map((streak, index) => ({
      rank: index + 1,
      userId: streak.userId,
      name: (streak.userId as any)?.name || 'Anonymous',
      avatar: (streak.userId as any)?.avatar,
      streak: streak.currentCount,
      badges: streak.badges?.length || 0,
      type: streak.type,
    }));

    return NextResponse.json(leaderboard || [], { status: 200 });
  } catch (error: any) {
    console.error('Get leaderboard error:', error);
    return NextResponse.json([], { status: 200 });
  }
}
