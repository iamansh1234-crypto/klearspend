'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import PaymentCard from './PaymentCard';

interface AddCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd?: (cardData: any) => Promise<void>;
  userName: string;
  onCardAdded?: () => void;
}

export default function AddCardModal({
  isOpen,
  onClose,
  onAdd,
  userName,
  onCardAdded,
}: AddCardModalProps) {
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardName: '',
    cvv: '',
    expiryDate: '',
    cardType: 'PLATINUM',
  });

  const [preview, setPreview] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === 'cardNumber') {
      // Format: 1111 2222 3333 4444
      const cleaned = value.replace(/\D/g, '').slice(0, 16);
      const formatted = cleaned
        .replace(/(\d{4})(?=\d)/g, '$1 ')
        .slice(0, 19);
      setFormData({ ...formData, [name]: formatted });
    } else if (name === 'expiryDate') {
      // Format: MM/YY
      const cleaned = value.replace(/\D/g, '').slice(0, 4);
      const formatted =
        cleaned.length >= 2 ? `${cleaned.slice(0, 2)}/${cleaned.slice(2)}` : cleaned;
      setFormData({ ...formData, [name]: formatted });
    } else if (name === 'cvv') {
      // Max 4 digits
      setFormData({ ...formData, [name]: value.replace(/\D/g, '').slice(0, 4) });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.cardNumber || !formData.cardName || !formData.cvv || !formData.expiryDate) {
      alert('❌ Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      // Call API to save card
      const response = await fetch('/api/users/cards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(`❌ ${data.error || 'Failed to add card'}`);
        return;
      }

      // Also call the optional onAdd callback if provided
      if (onAdd) {
        await onAdd(formData);
      }

      // Notify parent component BEFORE closing modal to ensure data is fetched
      if (onCardAdded) {
        await onCardAdded();
      }

      setFormData({ cardNumber: '', cardName: '', cvv: '', expiryDate: '', cardType: 'PLATINUM' });
      setPreview(false);
      onClose();

      alert('✅ Card added successfully!');
    } catch (error) {
      console.error('Error adding card:', error);
      alert('❌ Failed to add card');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white/10 backdrop-blur-md rounded-2xl xs:rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white/20"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 xs:p-6 sm:p-6 rounded-t-2xl xs:rounded-t-3xl">
          <div className="flex justify-between items-center">
            <h2 className="text-lg xs:text-xl sm:text-2xl font-bold">Add Payment Card</h2>
            <button
              onClick={onClose}
              className="text-lg xs:text-xl hover:bg-white/20 p-2 rounded-full transition"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 xs:p-6 sm:p-8">
          {preview ? (
            // Preview Mode
            <div className="space-y-4 xs:space-y-6">
              <PaymentCard
                cardNumber={formData.cardNumber.replace(/\s/g, '')}
                cardName={formData.cardName}
                cvv={formData.cvv}
                expiryDate={formData.expiryDate}
                cardType={formData.cardType}
                userName={userName}
              />

              <div className="flex flex-col xs:flex-row gap-3 xs:gap-4">
                <button
                  onClick={() => setPreview(false)}
                  className="flex-1 px-4 xs:px-6 py-2.5 xs:py-3 border-2 border-blue-500 text-blue-300 font-bold rounded-lg xs:rounded-xl hover:bg-blue-500/20 transition text-sm xs:text-base"
                >
                  ← Edit
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 px-4 xs:px-6 py-2.5 xs:py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg xs:rounded-xl hover:shadow-lg transition disabled:opacity-50 text-sm xs:text-base"
                >
                  {loading ? '⏳ Adding...' : '✅ Confirm & Add Card'}
                </button>
              </div>
            </div>
          ) : (
            // Form Mode
            <form onSubmit={(e) => { e.preventDefault(); setPreview(true); }} className="space-y-4 xs:space-y-6">
              {/* Card Type */}
              <div>
                <label className="block text-xs xs:text-sm font-semibold text-gray-300 mb-1.5 xs:mb-2">
                  Card Type
                </label>
                <select
                  name="cardType"
                  value={formData.cardType}
                  onChange={handleInputChange}
                  className="w-full px-3 xs:px-4 py-2 xs:py-3 border-2 border-white/20 rounded-lg focus:outline-none focus:border-blue-500 bg-white/10 text-white text-xs xs:text-sm"
                >
                  <option value="PLATINUM" className="bg-slate-900">Platinum (Purple)</option>
                  <option value="GOLD" className="bg-slate-900">Gold (Yellow)</option>
                  <option value="SILVER" className="bg-slate-900">Silver (Gray)</option>
                  <option value="BLACK" className="bg-slate-900">Black (Premium)</option>
                  <option value="STANDARD" className="bg-slate-900">Standard (Blue)</option>
                </select>
              </div>

              {/* Bank Name */}
              <div>
                <label className="block text-xs xs:text-sm font-semibold text-gray-300 mb-1.5 xs:mb-2">
                  Bank Name
                </label>
                <input
                  type="text"
                  name="cardName"
                  placeholder="e.g., HDFC Bank"
                  value={formData.cardName}
                  onChange={handleInputChange}
                  className="w-full px-3 xs:px-4 py-2 xs:py-3 border-2 border-white/20 rounded-lg focus:outline-none focus:border-blue-500 bg-white/10 text-white placeholder-gray-400 text-xs xs:text-sm"
                />
              </div>

              {/* Card Number */}
              <div>
                <label className="block text-xs xs:text-sm font-semibold text-gray-300 mb-1.5 xs:mb-2">
                  Card Number
                </label>
                <input
                  type="text"
                  name="cardNumber"
                  placeholder="1111 2222 3333 4444"
                  value={formData.cardNumber}
                  onChange={handleInputChange}
                  maxLength={19}
                  className="w-full px-3 xs:px-4 py-2 xs:py-3 border-2 border-white/20 rounded-lg focus:outline-none focus:border-blue-500 bg-white/10 text-white placeholder-gray-400 font-mono text-xs xs:text-sm"
                />
              </div>

              {/* Expiry & CVV */}
              <div className="grid grid-cols-2 gap-2 xs:gap-4">
                <div>
                  <label className="block text-xs xs:text-sm font-semibold text-gray-300 mb-1.5 xs:mb-2">
                    Expiry Date
                  </label>
                  <input
                    type="text"
                    name="expiryDate"
                    placeholder="MM/YY"
                    value={formData.expiryDate}
                    onChange={handleInputChange}
                    maxLength={5}
                    className="w-full px-3 xs:px-4 py-2 xs:py-3 border-2 border-white/20 rounded-lg focus:outline-none focus:border-blue-500 bg-white/10 text-white placeholder-gray-400 text-xs xs:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs xs:text-sm font-semibold text-gray-300 mb-1.5 xs:mb-2">
                    CVV
                  </label>
                  <input
                    type="password"
                    name="cvv"
                    placeholder="XXX"
                    value={formData.cvv}
                    onChange={handleInputChange}
                    maxLength={4}
                    className="w-full px-3 xs:px-4 py-2 xs:py-3 border-2 border-white/20 rounded-lg focus:outline-none focus:border-blue-500 bg-white/10 text-white placeholder-gray-400 text-xs xs:text-sm"
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex flex-col xs:flex-row gap-3 xs:gap-4 pt-2 xs:pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 xs:px-6 py-2.5 xs:py-3 border-2 border-white/20 text-gray-300 font-bold rounded-lg xs:rounded-xl hover:bg-white/5 transition text-sm xs:text-base"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 xs:px-6 py-2.5 xs:py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg xs:rounded-xl hover:shadow-lg transition text-sm xs:text-base"
                >
                  Preview Card 👀
                </button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
