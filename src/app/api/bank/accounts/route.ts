import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import BankAccount from '@/models/BankAccount';
import AggregatedTransaction from '@/models/AggregatedTransaction';

/**
 * GET /api/bank/accounts
 * List all linked bank accounts for the user
 */
export async function GET(req: NextRequest) {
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

    const accounts = await BankAccount.find({
      userId: user._id,
      isActive: true,
    }).sort({ linkedAt: -1 });

    // Fetch transaction count for each account
    const accountsWithStats = await Promise.all(
      accounts.map(async (account) => {
        const transactionCount = await AggregatedTransaction.countDocuments({
          bankAccountId: account._id,
        });

        return {
          _id: account._id,
          bankName: account.bankName,
          accountNumber: account.accountNumber,
          accountHolder: account.accountHolder,
          accountType: account.accountType,
          balance: account.balance,
          linkedAt: account.linkedAt,
          lastSync: account.lastSync,
          consentStatus: account.consentStatus,
          transactionCount,
        };
      })
    );

    return NextResponse.json(
      {
        success: true,
        accounts: accountsWithStats,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[GET_ACCOUNTS]', error);
    return NextResponse.json(
      {
        error: error.message || 'Failed to fetch accounts',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/bank/accounts/:accountId
 * Remove a linked bank account
 */
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession();

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const accountId = searchParams.get('id');

    if (!accountId) {
      return NextResponse.json(
        { error: 'Account ID is required' },
        { status: 400 }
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

    // Mark account as inactive
    await BankAccount.findByIdAndUpdate(accountId, {
      isActive: false,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Account disconnected successfully',
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[DELETE_ACCOUNT]', error);
    return NextResponse.json(
      {
        error: error.message || 'Failed to disconnect account',
      },
      { status: 500 }
    );
  }
}
