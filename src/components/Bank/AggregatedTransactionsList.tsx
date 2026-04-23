'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TransactionCategorizer, TransactionCategory } from '@/lib/transactionCategorizer';
import { KlearLoader } from '@/components/Klear';
import { TrendingDown, Calendar } from 'lucide-react';
import Link from 'next/link';

interface Transaction {
  _id: string;
  merchant: string;
  amount: number;
  category: TransactionCategory;
  categoryConfidence: number;
  date: string;
  narration: string;
  bankName: string;
}

interface AggregatedTransactionsListProps {
  category?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
}

export function AggregatedTransactionsList({
  category,
  startDate,
  endDate,
  limit = 100,
}: AggregatedTransactionsListProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();

        if (category) params.append('category', category);
        if (startDate) params.append('startDate', startDate.toISOString());
        if (endDate) params.append('endDate', endDate.toISOString());
        params.append('limit', limit.toString());

        const response = await fetch(`/api/bank/transactions?${params}`);
        const data = await response.json();

        if (!response.ok) throw new Error(data.error);

        setTransactions(data.transactions);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [category, startDate, endDate, limit]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <KlearLoader />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-lightning bg-red-100 border-2 border-red-300 text-red-700 text-sm">
        {error}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <TrendingDown size={40} className="text-klear-dark opacity-20 mx-auto mb-4" />
        <p className="text-klear-dark opacity-60 font-cascadia">
          No transactions found for this period
        </p>
      </div>
    );
  }

  // Group transactions by date
  const groupedByDate = transactions.reduce(
    (acc, txn) => {
      const date = new Date(txn.date).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      if (!acc[date]) acc[date] = [];
      acc[date].push(txn);
      return acc;
    },
    {} as Record<string, Transaction[]>
  );

  return (
    <div className="space-y-6">
      {Object.entries(groupedByDate).map(([date, dayTransactions]) => (
        <motion.div
          key={date}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Date Header */}
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={16} className="text-klear-dark opacity-40" />
            <h3 className="text-sm font-cascadia font-semibold text-klear-dark opacity-70">
              {date}
            </h3>
          </div>

          {/* Transactions for this date */}
          <div className="space-y-2">
            {dayTransactions.map((txn) => {
              const emoji = TransactionCategorizer.getCategoryEmoji(txn.category as TransactionCategory);
              const color = TransactionCategorizer.getCategoryColor(txn.category as TransactionCategory);

              return (
                <motion.div
                  key={txn._id}
                  whileHover={{ x: 4 }}
                  className="p-4 rounded-lightning bg-white border border-klear-dark border-opacity-10 hover:border-klear-purple hover:border-opacity-30 transition-all flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${color}`}>
                      {emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-cascadia font-medium text-klear-dark truncate">
                        {txn.merchant}
                      </p>
                      <p className="text-xs font-cascadia text-klear-dark opacity-50 truncate">
                        {txn.narration}
                      </p>
                      <p className="text-xs font-cascadia text-klear-dark opacity-40 mt-0.5">
                        {txn.bankName}
                        {txn.categoryConfidence < 80 && (
                          <span className="ml-2">
                            (
                            {txn.category}
                            {txn.categoryConfidence}%)
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <p className="font-cascadia font-semibold text-red-600 mr-2">
                      -₹{txn.amount.toLocaleString()}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
