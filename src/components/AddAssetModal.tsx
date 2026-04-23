'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface AddAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (asset: any) => void;
}

export default function AddAssetModal({ isOpen, onClose, onAdd }: AddAssetModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'Equity',
    value: '',
    quantity: '',
    currentPrice: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      ...formData,
      value: parseFloat(formData.value) || 0,
      quantity: parseFloat(formData.quantity) || 0,
      currentPrice: parseFloat(formData.currentPrice) || 0,
    });
    setFormData({
      name: '',
      type: 'Equity',
      value: '',
      quantity: '',
      currentPrice: '',
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-3 xs:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white/10 backdrop-blur-md rounded-lg xs:rounded-2xl p-4 xs:p-6 sm:p-8 max-w-md w-full border border-white/20"
      >
        <h2 className="text-xl xs:text-2xl font-bold text-white mb-4 xs:mb-6">Add Investment</h2>

        <form onSubmit={handleSubmit} className="space-y-3 xs:space-y-4">
          <div>
            <label className="block text-xs xs:text-sm font-medium text-gray-300 mb-1.5 xs:mb-2">
              Investment Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., TCS Stock"
              required
              className="w-full px-3 xs:px-4 py-2 xs:py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 text-xs xs:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400/50"
            />
          </div>

          <div>
            <label className="block text-xs xs:text-sm font-medium text-gray-300 mb-1.5 xs:mb-2">Type</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full px-3 xs:px-4 py-2 xs:py-2.5 bg-white/10 border border-white/20 rounded-lg text-white text-xs xs:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400/50"
            >
              <option className="bg-slate-900">Equity</option>
              <option className="bg-slate-900">Debt</option>
              <option className="bg-slate-900">Mutual Fund</option>
              <option className="bg-slate-900">ETF</option>
              <option className="bg-slate-900">Gold</option>
              <option className="bg-slate-900">Real Estate</option>
              <option className="bg-slate-900">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs xs:text-sm font-medium text-gray-300 mb-1.5 xs:mb-2">
              Current Value (₹)
            </label>
            <input
              type="number"
              name="value"
              value={formData.value}
              onChange={handleChange}
              placeholder="0"
              step="0.01"
              min="0"
              required
              className="w-full px-3 xs:px-4 py-2 xs:py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 text-xs xs:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400/50"
            />
          </div>

          <div>
            <label className="block text-xs xs:text-sm font-medium text-gray-300 mb-1.5 xs:mb-2">
              Quantity (Optional)
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              placeholder="0"
              step="0.01"
              min="0"
              className="w-full px-3 xs:px-4 py-2 xs:py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 text-xs xs:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400/50"
            />
          </div>

          <div>
            <label className="block text-xs xs:text-sm font-medium text-gray-300 mb-1.5 xs:mb-2">
              Current Price (₹)
            </label>
            <input
              type="number"
              name="currentPrice"
              value={formData.currentPrice}
              onChange={handleChange}
              placeholder="0"
              step="0.01"
              min="0"
              className="w-full px-3 xs:px-4 py-2 xs:py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 text-xs xs:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400/50"
            />
          </div>

          <div className="flex gap-3 xs:gap-4 pt-2 xs:pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-3 xs:px-4 py-2 xs:py-2.5 border border-white/20 text-gray-300 font-medium rounded-lg hover:bg-white/5 transition-colors text-xs xs:text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-3 xs:px-4 py-2 xs:py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors text-xs xs:text-sm"
            >
              Add Investment
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
