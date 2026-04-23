import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { authOptions } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { cardNumber, cardName, cvv, expiryDate, cardType } = await req.json();

    // Validate card data
    if (!cardNumber || !cardName || !cvv || !expiryDate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    await connectDB();

    const newCard = {
      _id: new Date().getTime().toString(),
      cardNumber: cardNumber.replace(/\s/g, ''),
      cardName,
      cvv,
      expiryDate,
      cardType,
      createdAt: new Date(),
    };

    const user = await User.findByIdAndUpdate(
      session.user.id,
      { $push: { paymentCards: newCard } },
      { new: true }
    );

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Card added successfully',
      cards: user.paymentCards || [],
    });
  } catch (error: any) {
    console.error('Add card error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to add card' },
      { status: 500 }
    );
  }
}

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

    const user = await User.findById(session.user.id);

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      cards: user.paymentCards || [],
    });
  } catch (error: any) {
    console.error('Get cards error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch cards' },
      { status: 500 }
    );
  }
}
