import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { updateUserStreaks, getUserStreaks, getNextMilestone } from '@/lib/streaks';
import connectDB from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const userId = session.user.id || (session.user as any).userId;

    // Get user streaks
    const result = await getUserStreaks(userId);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    // Enrich with next milestone info
    const enrichedStreaks = result.streaks?.map((streak: any) => ({
      ...streak.toObject?.() || streak,
      nextMilestone: getNextMilestone(streak.currentCount),
    })) || [];

    return NextResponse.json({
      success: true,
      streaks: enrichedStreaks,
    });
  } catch (error) {
    console.error('Error in GET /api/spendwise/streaks:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const userId = session.user.id || (session.user as any).userId;
    const body = await request.json();

    if (body.action === 'update') {
      const result = await updateUserStreaks(userId);

      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 500 });
      }

      return NextResponse.json({
        success: true,
        message: result.message,
        streaks: result.streaks,
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error in POST /api/spendwise/streaks:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
