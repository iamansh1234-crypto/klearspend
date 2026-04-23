import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import BankAccount from '@/models/BankAccount';
import BankConsent from '@/models/BankConsent';
import { getSetuClient } from '@/lib/setuClient';

/**
 * POST /api/bank/create-customer
 * Creates a customer in Setu system or links existing
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const setuClient = getSetuClient();

    // Create customer in Setu
    const { customerId } = await setuClient.createCustomer(user.email);

    // Store customer ID in user document
    (user as any).setuCustomerId = customerId;
    await user.save();

    return NextResponse.json(
      {
        success: true,
        customerId,
        message: 'Customer created successfully',
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[CREATE_CUSTOMER]', error);
    return NextResponse.json(
      {
        error: error.message || 'Failed to create customer',
      },
      { status: 500 }
    );
  }
}
