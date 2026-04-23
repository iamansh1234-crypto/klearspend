import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import BankAccount from '@/models/BankAccount';
import BankConsent from '@/models/BankConsent';
import AggregatedTransaction from '@/models/AggregatedTransaction';
import { getSetuClient } from '@/lib/setuClient';
import { TransactionCategorizer } from '@/lib/transactionCategorizer';

/**
 * POST /api/bank/fetch-data
 * Fetches accounts and transactions after consent approval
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

    const { consentHandle } = await req.json();

    if (!consentHandle) {
      return NextResponse.json(
        { error: 'consentHandle is required' },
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

    const setuClient = getSetuClient();

    // Get consent status and linked accounts
    const consentStatus = await setuClient.getConsentStatus(consentHandle);

    if (consentStatus.status !== 'APPROVED') {
      return NextResponse.json(
        {
          error: 'Consent not approved yet',
          currentStatus: consentStatus.status,
        },
        { status: 400 }
      );
    }

    // Update consent status in DB
    await BankConsent.findOneAndUpdate(
      { setuConsentHandle: consentHandle },
      {
        status: 'ACTIVE',
        approvedAt: new Date(),
        linkedAccounts: consentStatus.linkedAccounts.map((acc: any) => acc.linkedAccId),
      }
    );

    // Fetch data for each linked account
    const accountsData: any[] = [];
    const transactionsData: any[] = [];

    for (const account of consentStatus.linkedAccounts) {
      try {
        // Fetch profile
        const profile = await setuClient.fetchProfile(consentHandle, account.linkedAccId);

        // Fetch transactions
        const transactions = await setuClient.fetchTransactions(consentHandle, account.linkedAccId);

        accountsData.push({
          setuAccountId: account.linkedAccId,
          bankName: account.fiId || 'Unknown Bank',
          accountNumber: account.maskedAccNumber || profile.accountNumber,
          accountHolder: profile.name,
          accountType: profile.accountType || 'Savings',
          balance: 0, // Usually not available in AA API
          profile,
        });

        transactionsData.push({
          accountId: account.linkedAccId,
          transactions: transactions || [],
        });
      } catch (error: any) {
        console.error(`[FETCH_DATA] Error fetching account ${account.linkedAccId}:`, error);
        // Continue with next account
      }
    }

    // Store accounts
    const savedAccounts = [];
    for (const accountData of accountsData) {
      // Check if account already exists
      let bankAccount = await BankAccount.findOne({
        userId: user._id,
        setuAccountId: accountData.setuAccountId,
      });

      if (bankAccount) {
        // Update existing
        bankAccount.lastSync = new Date();
        bankAccount.consentStatus = 'APPROVED';
        bankAccount.consentId = consentHandle;
        bankAccount.consentExpiresAt = new Date(new Date().getTime() + 365 * 24 * 60 * 60 * 1000);
      } else {
        // Create new
        bankAccount = new BankAccount({
          userId: user._id,
          setuAccountId: accountData.setuAccountId,
          bankName: accountData.bankName,
          accountNumber: accountData.accountNumber,
          accountHolder: accountData.accountHolder,
          accountType: accountData.accountType,
          consentId: consentHandle,
          consentStatus: 'APPROVED',
          consentExpiresAt: new Date(new Date().getTime() + 365 * 24 * 60 * 60 * 1000),
          lastSync: new Date(),
        });
      }

      await bankAccount.save();
      savedAccounts.push(bankAccount);
    }

    // Store transactions
    let transactionCount = 0;
    for (const txnData of transactionsData) {
      const bankAccount = await BankAccount.findOne({
        userId: user._id,
        setuAccountId: txnData.accountId,
      });

      if (!bankAccount) continue;

      for (const txn of txnData.transactions) {
        // Check if transaction already exists
        const exists = await AggregatedTransaction.findOne({
          userId: user._id,
          setuTransactionId: txn.id,
        });

        if (exists) continue;

        // Categorize transaction
        const { category, confidence } = TransactionCategorizer.categorizeTransaction(
          txn.narration || '',
          txn.narration || '',
          txn.amount
        );

        // Create transaction
        const aggTransaction = new AggregatedTransaction({
          userId: user._id,
          bankAccountId: bankAccount._id,
          setuTransactionId: txn.id,
          amount: txn.amount,
          transactionType: txn.type === 'DEBIT' ? 'DEBIT' : 'CREDIT',
          narration: txn.narration,
          merchant: txn.narration.split('-')[0]?.trim() || 'Unknown',
          category,
          categoryConfidence: confidence,
          referenceNumber: txn.refNumber,
          bankTransactionDate: new Date(txn.date),
          paymentMode: txn.mode || 'Unknown',
        });

        await aggTransaction.save();
        transactionCount++;
      }
    }

    return NextResponse.json(
      {
        success: true,
        accounts: savedAccounts.length,
        transactions: transactionCount,
        accountsData: savedAccounts.map(acc => ({
          _id: acc._id,
          accountNumber: acc.accountNumber,
          bankName: acc.bankName,
          accountHolder: acc.accountHolder,
        })),
        message: `Synced ${savedAccounts.length} account(s) and ${transactionCount} transaction(s)`,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[FETCH_DATA]', error);
    return NextResponse.json(
      {
        error: error.message || 'Failed to fetch data',
      },
      { status: 500 }
    );
  }
}
