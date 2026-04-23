'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { KlearButton } from '@/components/Klear';
import { ArrowLeft, Shield } from 'lucide-react';

interface OTPVerificationProps {
  mobileNumber: string;
  bank: string;
  onComplete: (consentHandle: string) => void;
  onBack: () => void;
}

export function OTPVerification({ mobileNumber, bank, onComplete, onBack }: OTPVerificationProps) {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 6) {
      setOtp(value);
      setError('');
    }
  };

  const handleSubmit = async () => {
    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      // In production, verify OTP with bank
      // For demo, we'll simulate the consent creation
      const response = await fetch('/api/bank/initiate-consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobileNumber }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      // OTP verified, move to consent screen
      onComplete(data.consentHandle);
    } catch (err: any) {
      setError(err.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = () => {
    setOtp('');
    setResendTimer(30);
    // In production, trigger OTP resend API
  };

  const forwardTo = ['+91', mobileNumber].join('');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-xl font-mortend font-bold text-klear-dark mb-2">
          Verify with OTP
        </h3>
        <p className="text-klear-dark opacity-70 font-cascadia text-sm">
          We sent a 6-digit OTP to {forwardTo}
        </p>
      </div>

      {/* OTP Input */}
      <div className="space-y-2">
        <input
          type="text"
          value={otp}
          onChange={handleOtpChange}
          placeholder="000000"
          maxLength={6}
          inputMode="numeric"
          className="w-full px-4 py-4 rounded-lightning border-2 border-klear-dark border-opacity-20 font-mono text-2xl text-center tracking-widest focus:outline-none focus:border-klear-purple focus:border-opacity-40"
        />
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

      {/* Security Info */}
      <div className="bg-blue-50 rounded-lightning p-4 border border-blue-200 flex gap-3">
        <Shield size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm font-cascadia text-blue-900">
          <p className="font-medium mb-1">🔒 Secure & Encrypted</p>
          <p className="opacity-80">Your bank connection is protected by RBI Account Aggregator standards</p>
        </div>
      </div>

      {/* Resend Option */}
      <div className="text-center">
        <p className="text-klear-dark opacity-70 font-cascadia text-sm mb-2">
          Didn't receive OTP?
        </p>
        <button
          onClick={handleResendOtp}
          disabled={resendTimer > 0}
          className="text-klear-purple font-cascadia font-medium hover:underline disabled:opacity-50"
        >
          {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
        </button>
      </div>

      {/* Navigation */}
      <div className="flex gap-3 pt-4">
        <KlearButton
          variant="secondary"
          onClick={onBack}
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2"
        >
          <ArrowLeft size={16} />
          Back
        </KlearButton>
        <KlearButton
          onClick={handleSubmit}
          disabled={otp.length !== 6 || loading}
          loading={loading}
          className="flex-1"
        >
          {loading ? 'Verifying...' : 'Verify'}
        </KlearButton>
      </div>
    </motion.div>
  );
}
