'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getMerchantIcon, getCategoryColor } from '@/utils/merchantIcons';

interface TransactionFormProps {
  onSubmit: (data: any) => Promise<void>;
  isLoading?: boolean;
  onClose?: () => void;
}

interface Card {
  _id: string;
  cardNumber: string;
  cardName: string;
  cardType?: string;
}

const categories = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Utilities', 'Health', 'Education', 'Invest', 'Rent', 'Other'];
const modes = ['Cash', 'Card', 'UPI', 'Bank Transfer', 'Wallet'];

export default function TransactionForm({ onSubmit, isLoading = false, onClose }: TransactionFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: 'Food',
    merchant: '',
    mode: 'Card',
    description: '',
    cardId: '',
  });

  const [cards, setCards] = useState<Card[]>([]);
  const [loadingCards, setLoadingCards] = useState(false);

  // Fetch cards when component mounts or mode changes
  useEffect(() => {
    if (formData.mode === 'Card') {
      fetchCards();
    }
  }, [formData.mode]);

  const fetchCards = async () => {
    try {
      setLoadingCards(true);
      const response = await fetch('/api/users/cards');
      const data = await response.json();
      setCards(data.cards || []);
      // Auto-select first card if available
      if (data.cards?.length > 0 && !formData.cardId) {
        setFormData(prev => ({
          ...prev,
          cardId: data.cards[0]._id,
        }));
      }
    } catch (error) {
      console.error('Error fetching cards:', error);
    } finally {
      setLoadingCards(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleModeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    const newFormData = {
      ...formData,
      mode: value,
      cardId: '', // Reset card selection when mode changes
    };
    setFormData(newFormData);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onSubmit({
        ...formData,
        amount: parseFloat(formData.amount),
        date: new Date().toISOString(),
      });
      
      // Reset form
      setFormData({
        title: '',
        amount: '',
        category: 'Food',
        merchant: '',
        mode: 'Card',
        description: '',
        cardId: '',
      });

      if (onClose) onClose();
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-4 sm:p-6 space-y-3 sm:space-y-4"
    >
      <div className="text-center mb-4 sm:mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Add Transaction</h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">Log your expense quickly</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
        {/* Title Input */}
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
            What did you spend on?
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Coffee at Starbucks"
            className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition text-sm"
            required
          />
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
            Amount (₹)
          </label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="0"
            min="0"
            step="0.01"
            className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition text-sm"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-4">
          {/* Category Select */}
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
              Category
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-2 sm:px-3 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition text-xs sm:text-sm"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Mode Select */}
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
              Payment Mode
            </label>
            <select
              name="mode"
              value={formData.mode}
              onChange={handleModeChange}
              className="w-full px-2 sm:px-3 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition text-xs sm:text-sm"
            >
              {modes.map(mode => (
                <option key={mode} value={mode}>{mode}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Merchant Input */}
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
            Merchant/Vendor (Optional)
          </label>
          <input
            type="text"
            name="merchant"
            value={formData.merchant}
            onChange={handleChange}
            placeholder="e.g., Starbucks"
            className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition text-sm"
          />
        </div>

        {/* Card Selection - Show only when mode is "Card" */}
        {formData.mode === 'Card' && (
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
              Select Payment Card
            </label>
            {loadingCards ? (
              <div className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-200 text-xs sm:text-sm text-gray-500">
                Loading cards...
              </div>
            ) : cards.length === 0 ? (
              <div className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-orange-200 bg-orange-50 text-xs sm:text-sm text-orange-700">
                No cards saved. Please add a card in your profile first.
              </div>
            ) : (
              <select
                name="cardId"
                value={formData.cardId}
                onChange={handleChange}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition text-xs sm:text-sm"
              >
                <option value="">Select a card...</option>
                {cards.map(card => (
                  <option key={card._id} value={card._id}>
                    {card.cardName} - {card.cardNumber.slice(-4)} ({card.cardType || 'Card'})
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {/* Description */}
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">
            Notes (Optional)
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Add any notes..."
            rows={2}
            className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition resize-none text-sm"
          />
        </div>

        {/* Submit Button */}
        <motion.button
          type="submit"
          disabled={isLoading}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-2.5 sm:py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
        >
          {isLoading ? '⏳ Saving...' : '💾 Save Transaction'}
        </motion.button>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="w-full text-gray-600 py-2 sm:py-2.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition text-sm sm:text-base font-medium"
          >
            Cancel
          </button>
        )}
      </form>
    </motion.div>
  );
}
