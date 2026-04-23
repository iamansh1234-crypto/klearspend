import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateChatResponse } from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const userMessage = body?.message;

    if (!userMessage || typeof userMessage !== 'string') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const result = await generateChatResponse(userMessage);

    if (!result.allowed) {
      return NextResponse.json({ allowed: false, reason: result.reason }, { status: 200 });
    }

    return NextResponse.json({ allowed: true, reply: result.reply }, { status: 200 });
  } catch (error) {
    console.error('AI chat route error:', error);
    return NextResponse.json({ error: 'Failed to process chat' }, { status: 500 });
  }
}
