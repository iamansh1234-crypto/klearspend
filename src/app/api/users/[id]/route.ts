import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Transaction from '@/models/Transaction';
import { authOptions } from '@/lib/auth';
import { calculateFinancialMetrics, getHealthStatus, getStartOfMonth, getEndOfMonth } from '@/utils/calculations';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Only allow users to view their own profile
    if (id !== session.user.id) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    await connectDB();

    const user = await User.findById(id);

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Fetch current month transactions to calculate metrics
    const currentStart = getStartOfMonth();
    const currentEnd = getEndOfMonth();

    const transactions = await Transaction.find({
      userId: user._id,
      date: {
        $gte: currentStart,
        $lte: currentEnd,
      },
    });

    // Calculate metrics
    const metrics = calculateFinancialMetrics(
      transactions.map(txn => ({
        _id: txn._id.toString(),
        userId: txn.userId.toString(),
        title: txn.title,
        amount: txn.amount,
        category: txn.category,
        merchant: txn.merchant,
        mode: txn.mode,
        isManual: txn.isManual,
        description: txn.description,
        tags: txn.tags,
        date: txn.date.toISOString(),
        createdAt: txn.createdAt?.toISOString() || '',
        updatedAt: txn.updatedAt?.toISOString() || '',
      }))
    );

    // Update user's financial persona
    user.financialPersona = {
      score: metrics.healthScore,
      healthStatus: getHealthStatus(metrics.healthScore),
      spendingPattern: `Monthly spend: ₹${metrics.totalSpend}`,
    };

    await user.save();

    // Return user with updated metrics
    return NextResponse.json(
      {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          country: user.country,
          phone: user.phone,
          emailVerified: user.emailVerified,
          financialPersona: user.financialPersona,
        },
        metrics,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Only allow users to update their own profile
    const sessionUserId = String(session.user.id).trim();
    const requestedId = String(id).trim();
    
    if (requestedId !== sessionUserId) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    const body = await req.json();
    await connectDB();

    const user = await User.findById(id);

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Update allowed fields only
    const allowedFields = ['name', 'country', 'phone', 'profileImage'];
    allowedFields.forEach((field) => {
      if (field in body) {
        user[field as any] = body[field];
      }
    });

    await user.save();

    return NextResponse.json(user, { status: 200 });
  } catch (error: any) {
    console.error('Update user error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);

    console.log('=== PATCH Phone Update ===');
    console.log('Session email:', session?.user?.email);
    console.log('Params ID:', id);

    if (!session || !session.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await req.json();
    const { phoneNumber } = body;

    if (!phoneNumber) {
      return NextResponse.json(
        { error: 'Phone number is required' },
        { status: 400 }
      );
    }

    // Validate phone number - remove non-digits and check length
    const cleanedPhoneNumber = phoneNumber.replace(/\D/g, '');
    if (cleanedPhoneNumber.length < 10 || cleanedPhoneNumber.length > 15) {
      return NextResponse.json(
        { error: 'Phone number must contain at least 10 digits' },
        { status: 400 }
      );
    }

    // Verify user by email (from session) matches the ID being updated
    const user = await User.findOne({ email: session.user.email });
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Double check the ID matches
    if (String(user._id) !== String(id)) {
      console.warn(`⚠️ ID mismatch: ${String(user._id)} !== ${String(id)}`);
      return NextResponse.json(
        { error: 'Forbidden - cannot update another user profile' },
        { status: 403 }
      );
    }

    console.log('Storing cleaned phone number:', cleanedPhoneNumber);

    // Update phone number
    user.phone = cleanedPhoneNumber;
    await user.save();

    console.log('✅ Phone updated in DB:', user.phone);

    return NextResponse.json(
      {
        message: 'Phone number updated successfully',
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          phoneNumber: user.phone,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Update phone error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
