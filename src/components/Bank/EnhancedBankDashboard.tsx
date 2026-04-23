'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AggregatedTransactionsList, SpendingChart } from '@/components/Bank';
import { KlearButton, KlearCard } from '@/components/Klear';
import { Plus, LinkIcon, TrendingDown, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

interface LinkedAccount {
  _id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  balance: number;
  transactionCount: number;
  lastSync: string;
}

export function EnhancedBankDashboard() {
  const [linkedAccounts, setLinkedAccounts] = useState<LinkedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showBalances, setShowBalances] = useState(true);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/bank/accounts');
        const data = await response.json();

        if (!response.ok) throw new Error(data.error);

        setLinkedAccounts(data.accounts);
      } catch (err: any) {
        // No accounts linked yet - this is okay
        console.log('No linked accounts');
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  const totalBalance = linkedAccounts.reduce((sum, acc) => sum + acc.balance, 0);
  const totalTransactions = linkedAccounts.reduce((sum, acc) => sum + acc.transactionCount, 0);

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-mortend font-bold text-klear-dark">Your Bank Data</h1>
          <p className="text-klear-dark opacity-70 font-cascadia mt-2">
            {linkedAccounts.length} account(s) connected • {totalTransactions} transactions
          </p>
        </div>

        <div className="flex gap-2">
          <KlearButton
            variant="secondary"
            onClick={() => setShowBalances(!showBalances)}
            className="flex items-center gap-2"
          >
            {showBalances ? <Eye size={18} /> : <EyeOff size={18} />}
          </KlearButton>

          <Link href="/connect-bank">
            <KlearButton className="flex items-center gap-2">
              <LinkIcon size={18} />
              Connect Account
            </KlearButton>
          </Link>
        </div>
      </motion.div>

      {/* Linked Accounts Section */}
      {linkedAccounts.length > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {linkedAccounts.map(account => (
            <KlearCard key={account._id} className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-cascadia font-bold text-klear-dark">
                    {account.bankName}
                  </h3>
                  <p className="text-sm font-cascadia text-klear-dark opacity-60 mt-1">
                    {account.accountNumber}
                  </p>
                  <p className="text-xs font-cascadia text-klear-dark opacity-50 mt-1">
                    {account.accountHolder}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-klear-purple bg-opacity-10 flex items-center justify-center">
                  🏦
                </div>
              </div>

              <div className="pt-4 border-t border-klear-dark border-opacity-10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-cascadia text-klear-dark opacity-70">
                    Balance
                  </span>
                  <span className="font-cascadia font-semibold text-klear-dark">
                    {showBalances ? `₹${account.balance.toLocaleString()}` : '••••••'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-cascadia text-klear-dark opacity-70">
                    Transactions
                  </span>
                  <span className="font-cascadia font-semibold text-klear-dark">
                    {account.transactionCount}
                  </span>
                </div>

                <div className="text-xs font-cascadia text-klear-dark opacity-50">
                  Last sync: {new Date(account.lastSync).toLocaleDateString()}
                </div>
              </div>
            </KlearCard>
          ))}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <KlearCard className="text-center py-12 space-y-4">
            <div className="w-16 h-16 rounded-full bg-klear-purple bg-opacity-10 flex items-center justify-center mx-auto">
              <LinkIcon size={32} className="text-klear-purple opacity-60" />
            </div>
            <div>
              <h3 className="font-cascadia font-bold text-klear-dark mb-2">
                No Accounts Connected
              </h3>
              <p className="text-klear-dark opacity-60 font-cascadia mb-6">
                Connect your bank account to auto-sync transactions and get smarter insights
              </p>
            </div>
            <Link href="/connect-bank">
              <KlearButton className="inline-flex items-center gap-2">
                <LinkIcon size={18} />
                Connect Your First Account
              </KlearButton>
            </Link>
          </KlearCard>
        </motion.div>
      )}

      {/* Spending Analytics */}
      {linkedAccounts.length > 0 && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-2xl font-mortend font-bold text-klear-dark mb-6">
              Spending Analytics
            </h2>
            <SpendingChart />
          </motion.div>

          {/* Transactions List */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-2xl font-mortend font-bold text-klear-dark mb-6">
              Recent Transactions
            </h2>
            <KlearCard>
              <AggregatedTransactionsList limit={50} />
            </KlearCard>
          </motion.div>
        </>
      )}
    </div>
  );
}
