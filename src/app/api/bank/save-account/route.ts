import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { LinkedAccount } from '@/models';
import dbConnect from '@/lib/mongodb';

/**
 * Save Linked Account - POST /api/bank/save-account
 * Saves a newly linked Setu account to database
 */

interface SaveAccountBody {
  accountId: string;
  fiId: string;
  accountNumber: string;
  accountType: string;
  accountSubType?: string;
  consentId: string;
  consentHandle: string;
  customerId: string;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json() as SaveAccountBody;

    // Save linked account
    const linkedAccount = await LinkedAccount.create({
      userId: session.user.id,
      ...body,
      consentStatus: 'APPROVED',
      linkedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      account: linkedAccount,
    });
  } catch (error: any) {
    console.error('Save account error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to save account' },
      { status: 500 }
    );
  }
}

/**
 * Get Linked Accounts - GET /api/bank/save-account
 * Fetches all linked accounts for current user
 */

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const accounts = await LinkedAccount.find({
      userId: session.user.id,
      active: true,
    }).sort({ linkedAt: -1 });

    return NextResponse.json({
      success: true,
      accounts,
      count: accounts.length,
    });
  } catch (error: any) {
    console.error('Get accounts error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch accounts' },
      { status: 500 }
    );
  }
}
