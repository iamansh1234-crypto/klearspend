'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { KlearButton } from '@/components/Klear';
import { ArrowLeft } from 'lucide-react';

interface MobileNumberInputProps {
  onSubmit: (mobile: string) => void;
  onBack: () => void;
}

export function MobileNumberInput({ onSubmit, onBack }: MobileNumberInputProps) {
  const [mobileNumber, setMobileNumber] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, ''); // Only digits
    if (value.length <= 10) {
      setMobileNumber(value);
      setError('');
    }
  };

  const handleSubmit = () => {
    if (mobileNumber.length !== 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }

    onSubmit(mobileNumber);
  };

  const isValid = mobileNumber.length === 10;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-xl font-mortend font-bold text-klear-dark mb-2">
          Mobile Number
        </h3>
        <p className="text-klear-dark opacity-70 font-cascadia text-sm">
          Enter the mobile number linked with your bank account
        </p>
      </div>

      <div className="space-y-2">
        <div className="relative flex items-center">
          <span className="absolute left-4 text-klear-dark opacity-60 font-cascadia font-medium">
            +91
          </span>
          <input
            type="tel"
            value={mobileNumber}
            onChange={handleChange}
            placeholder="98765 43210"
            maxLength={10}
            className="w-full pl-12 pr-4 py-3 rounded-lightning border-2 border-klear-dark border-opacity-20 font-cascadia text-lg tracking-widest focus:outline-none focus:border-klear-purple focus:border-opacity-40"
          />
        </div>

        {mobileNumber && (
          <div className="text-xs text-klear-dark opacity-60 font-cascadia">
            {mobileNumber.length}/10 digits
          </div>
        )}
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-lightning bg-red-100 border-2 border-red-300 text-red-700 text-sm font-cascadia"
        >
          {error}
        </motion.div>
      )}

      <div className="bg-klear-dark bg-opacity-5 rounded-lightning p-4 border border-klear-dark border-opacity-10">
        <p className="text-xs text-klear-dark opacity-60 font-cascadia">
          ✓ This mobile number will receive an OTP from your bank for verification
        </p>
      </div>

      <div className="flex gap-3 pt-4">
        <KlearButton
          variant="secondary"
          onClick={onBack}
          className="flex-1 flex items-center justify-center gap-2"
        >
          <ArrowLeft size={16} />
          Back
        </KlearButton>
        <KlearButton
          onClick={handleSubmit}
          disabled={!isValid}
          className="flex-1"
        >
          Continue
        </KlearButton>
      </div>
    </motion.div>
  );
}
