'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { KlearCard, KlearButton } from '@/components/Klear';
import { BankSelectionDropdown } from './BankSelectionDropdown';
import { MobileNumberInput } from './MobileNumberInput';
import { OTPVerification } from './OTPVerification';
import { ConsentApprovalScreen } from './ConsentApprovalScreen';
import { Building, Check, ArrowRight, ChevronLeft } from 'lucide-react';

export type ConnectBankStep = 'welcome' | 'mobile' | 'bank_select' | 'otp' | 'consent' | 'success';

interface ConnectBankFlowProps {
  onSuccess?: (accountData: any) => void;
  onCancel?: () => void;
}

export function ConnectBankFlow({ onSuccess, onCancel }: ConnectBankFlowProps) {
  const router = useRouter();
  const [step, setStep] = useState<ConnectBankStep>('welcome');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    mobileNumber: '',
    bank: '',
    otp: '',
    consentHandle: '',
    consentId: '',
    customerId: '',
  });

  const handleStartFlow = () => {
    setStep('mobile');
    setError(null);
  };

  const handleMobileSubmit = async (mobile: string) => {
    setLoading(true);
    setError(null);
    try {
      // Create customer in Setu
      const response = await fetch('/api/setu/get-token', { method: 'POST' });
      if (!response.ok) throw new Error('Failed to authenticate with Setu');
      
      setFormData(prev => ({ ...prev, mobileNumber: mobile, customerId: mobile }));
      setStep('bank_select');
    } catch (err: any) {
      setError(err.message || 'Failed to verify mobile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBankSelect = (bank: string) => {
    setFormData(prev => ({ ...prev, bank }));
    setStep('otp');
  };

  const handleOTPComplete = async (handle: string) => {
    setLoading(true);
    setError(null);
    try {
      // Initiate Setu consent
      const response = await fetch('/api/setu/initiate-consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: formData.customerId,
          mobile: formData.mobileNumber,
        }),
      });

      if (!response.ok) throw new Error('Failed to initiate consent');
      
      const data = await response.json();
      setFormData(prev => ({
        ...prev,
        consentHandle: handle,
        consentId: data.consentId,
      }));
      setStep('consent');
    } catch (err: any) {
      setError(err.message || 'Failed to process OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleConsentComplete = async (accountData: any) => {
    setLoading(true);
    try {
      // Link accounts from Setu
      const response = await fetch('/api/setu/link-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consentId: formData.consentId,
          consentHandle: formData.consentHandle,
          customerId: formData.customerId,
        }),
      });

      if (!response.ok) throw new Error('Failed to link accounts');
      
      const linkedData = await response.json();
      setStep('success');
      setTimeout(() => {
        onSuccess?.({ ...accountData, ...linkedData });
        router.push('/dashboard');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to complete consent. Please try again.');
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep('welcome');
    setFormData({
      mobileNumber: '',
      bank: '',
      otp: '',
      consentHandle: '',
      consentId: '',
      customerId: '',
    });
    setError(null);
  };

  // Render based on step
  const renderStep = () => {
    switch (step) {
      case 'welcome':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="relative space-y-8"
          >
            {/* Animated Background Elements */}
            <div className="absolute inset-0 -z-10 overflow-hidden rounded-2xl">
              <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-72 h-72 bg-gradient-to-tr from-blue-600/10 to-purple-600/10 rounded-full blur-3xl"></div>
            </div>

            {/* Icon */}
            <div className="flex justify-center pt-2">
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="relative"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl opacity-75 blur-xl"></div>
                <div className="relative w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-2xl">
                  <Building size={48} className="text-white" strokeWidth={1.5} />
                </div>
              </motion.div>
            </div>

            {/* Title & Subtitle */}
            <div className="text-center space-y-3">
              <h1 className="text-4xl font-bold text-white drop-shadow-lg">
                Link Your Bank
              </h1>
              <p className="text-base text-white/85 leading-relaxed max-w-sm mx-auto font-medium">
                Connect securely and unlock smarter financial insights. Automatic transaction sync in seconds.
              </p>
            </div>

            {/* Features List */}
            <div className="space-y-3">
              {[
                { icon: '🔒', label: 'Bank-grade encryption', desc: 'Your credentials stay safe' },
                { icon: '⚡', label: 'Instant sync', desc: '90 days of transaction history' },
                { icon: '🎯', label: 'Smart insights', desc: 'Auto-categorized spending analysis' },
              ].map((feature, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 + 0.2, duration: 0.4 }}
                  className="flex gap-3 p-4 rounded-xl bg-white/8 backdrop-blur-sm border border-white/20 hover:bg-white/12 hover:border-white/30 transition-all duration-300"
                >
                  <span className="text-2xl flex-shrink-0">{feature.icon}</span>
                  <div className="flex-1">
                    <p className="font-semibold text-white text-sm">{feature.label}</p>
                    <p className="text-xs text-white/70 mt-0.5">{feature.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-red-500/10 backdrop-blur-sm border border-red-500/30 text-red-400 text-sm font-medium"
              >
                {error}
              </motion.div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                onClick={() => onCancel ? onCancel() : router.back()}
                className="flex-1 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold transition-all duration-300 hover:scale-105 active:scale-95"
              >
                Maybe Later
              </button>
              <button
                onClick={handleStartFlow}
                className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold shadow-lg shadow-purple-500/50 transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center gap-2 group"
              >
                Start Now
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </motion.div>
        );

      case 'mobile':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setStep('welcome')}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <ChevronLeft size={20} className="text-white" />
                </button>
                <div>
                  <h2 className="text-2xl font-bold text-white drop-shadow-md">Verify Mobile</h2>
                  <p className="text-sm text-white/75 font-medium">Step 1 of 4</p>
                </div>
              </div>
              <MobileNumberInput
                onSubmit={handleMobileSubmit}
                onBack={() => setStep('welcome')}
              />
            </div>
          </motion.div>
        );

      case 'bank_select':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setStep('mobile')}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <ChevronLeft size={20} className="text-white" />
                </button>
                <div>
                  <h2 className="text-2xl font-bold text-white drop-shadow-md">Select Bank</h2>
                  <p className="text-sm text-white/75 font-medium">Step 2 of 4</p>
                </div>
              </div>
              <BankSelectionDropdown
                selectedBank={formData.bank}
                onSelect={handleBankSelect}
                onBack={() => setStep('mobile')}
              />
            </div>
          </motion.div>
        );

      case 'otp':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setStep('bank_select')}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <ChevronLeft size={20} className="text-white" />
                </button>
                <div>
                  <h2 className="text-2xl font-bold text-white drop-shadow-md">Verify OTP</h2>
                  <p className="text-sm text-white/75 font-medium">Step 3 of 4</p>
                </div>
              </div>
              <OTPVerification
                mobileNumber={formData.mobileNumber}
                bank={formData.bank}
                onComplete={handleOTPComplete}
                onBack={() => setStep('bank_select')}
              />
            </div>
          </motion.div>
        );

      case 'consent':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setStep('otp')}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <ChevronLeft size={20} className="text-white" />
                </button>
                <div>
                  <h2 className="text-2xl font-bold text-white drop-shadow-md">Approve Access</h2>
                  <p className="text-sm text-white/75 font-medium">Step 4 of 4</p>
                </div>
              </div>
              <ConsentApprovalScreen
                mobileNumber={formData.mobileNumber}
                bank={formData.bank}
                consentHandle={formData.consentHandle}
                onSuccess={handleConsentComplete}
                onBack={() => setStep('otp')}
              />
            </div>
          </motion.div>
        );

      case 'success':
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="text-center space-y-8 py-4"
          >
            {/* Success Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
              className="relative w-24 h-24 mx-auto"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full opacity-30 blur-xl animate-pulse"></div>
              <div className="relative w-full h-full rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-2xl">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                >
                  <Check size={48} className="text-white" strokeWidth={3} />
                </motion.div>
              </div>
            </motion.div>

            {/* Success Message */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-3"
            >
              <h2 className="text-3xl font-bold text-white drop-shadow-lg">
                All Set!
              </h2>
              <p className="text-white/85 text-base leading-relaxed font-medium">
                Your bank account is connected and syncing. Transactions will appear on your dashboard shortly.
              </p>
            </motion.div>

            {/* Progress Bar */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ delay: 0.6, duration: 2 }}
              className="h-1 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"
            />

            <button
              onClick={handleReset}
              className="w-full px-6 py-3 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold shadow-lg shadow-purple-500/50 transition-all duration-300 hover:scale-105 active:scale-95"
            >
              Finish
            </button>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      {/* Backdrop blur container */}
      <div className="w-full max-w-md">
        <div className="relative">
          {/* Card with gradient border */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600/50 to-pink-600/50 rounded-2xl blur opacity-75"></div>
          <div className="relative bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-2xl rounded-2xl p-8 border border-white/10 shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl pointer-events-none"></div>
            <div className="relative">
              {renderStep()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}