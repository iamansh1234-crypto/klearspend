'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { KlearButton } from '@/components/Klear';
import { ArrowLeft, ExternalLink, AlertCircle, Check } from 'lucide-react';

interface ConsentApprovalScreenProps {
  mobileNumber: string;
  bank: string;
  consentHandle: string;
  onSuccess: (data: any) => void;
  onBack: () => void;
}

export function ConsentApprovalScreen({
  mobileNumber,
  bank,
  consentHandle,
  onSuccess,
  onBack,
}: ConsentApprovalScreenProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [consentApproved, setConsentApproved] = useState(false);

  const handleApproveConsent = () => {
    setLoading(true);

    // In development, auto-approve without opening bank window
    if (process.env.NODE_ENV === 'development' || typeof window === 'undefined') {
      console.log('[DEV MODE] Auto-approving consent...');
      
      // Simulate approval delay
      setTimeout(async () => {
        try {
          // In dev mode, just mark as approved and proceed
          setConsentApproved(true);
          setLoading(false);
          
          // Fetch linked accounts after approval
          setTimeout(() => {
            onSuccess({
              success: true,
              consentHandle,
              message: 'Consent approved successfully (dev mode)',
            });
          }, 1500);
        } catch (err) {
          setError('Failed to process consent approval');
          setLoading(false);
        }
      }, 2000);
      return;
    }

    // In production, open bank's consent URL in new window
    // and then poll for approval
    const approvalWindow = window.open(
      `https://api-sandbox.setu.co/redirect/${consentHandle}`,
      'bank-consent',
      'width=600,height=800'
    );

    // Poll for approval
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch('/api/bank/fetch-data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ consentHandle }),
        });

        const data = await response.json();

        if (response.ok) {
          clearInterval(pollInterval);
          approvalWindow?.close();
          setConsentApproved(true);
          setLoading(false);
          setTimeout(() => onSuccess(data), 1500);
        }
      } catch (err) {
        // Still waiting...
      }
    }, 2000);

    // Stop polling after 5 minutes
    setTimeout(() => {
      clearInterval(pollInterval);
      if (!consentApproved) {
        setLoading(false);
        setError('Consent approval took too long. Please try again.');
      }
    }, 300000);
  };

  if (consentApproved) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center space-y-6"
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 0.5 }}
          className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto"
        >
          <Check size={32} className="text-green-600" />
        </motion.div>
        <div>
          <h3 className="text-xl font-mortend font-bold text-klear-dark mb-2">
            Consent Approved!
          </h3>
          <p className="text-klear-dark opacity-70 font-cascadia">
            Fetching your transactions...
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-xl font-mortend font-bold text-klear-dark mb-2">
          Approve Bank Access
        </h3>
        <p className="text-klear-dark opacity-70 font-cascadia text-sm">
          Your bank will ask for your consent to share data with Klear Spend
        </p>
      </div>

      {/* Consent Details */}
      <div className="space-y-3">
        <div className="bg-klear-dark bg-opacity-5 rounded-lightning p-4 border border-klear-dark border-opacity-10">
          <p className="text-xs text-klear-dark opacity-60 font-cascadia font-semibold mb-2">
            WHAT YOU'RE SHARING
          </p>
          <ul className="space-y-2">
            <li className="flex gap-2 items-start">
              <Check size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
              <span className="text-sm font-cascadia text-klear-dark">
                Transaction history (last 90 days)
              </span>
            </li>
            <li className="flex gap-2 items-start">
              <Check size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
              <span className="text-sm font-cascadia text-klear-dark">
                Account details & balance
              </span>
            </li>
            <li className="flex gap-2 items-start">
              <Check size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
              <span className="text-sm font-cascadia text-klear-dark">
                Personal profile information
              </span>
            </li>
          </ul>
        </div>

        <div className="bg-yellow-50 rounded-lightning p-4 border border-yellow-200 flex gap-3">
          <AlertCircle size={20} className="text-yellow-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm font-cascadia text-yellow-900">
            <p className="font-medium mb-1">Your passwords are never shared</p>
            <p className="opacity-80">
              We use secure Account Aggregator technology approved by RBI
            </p>
          </div>
        </div>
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

      {/* Consent Duration */}
      <div className="text-center text-xs font-cascadia text-klear-dark opacity-60">
        <p>✓ Valid for 1 year • Can be revoked anytime</p>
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
          onClick={handleApproveConsent}
          loading={loading}
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2"
        >
          {loading ? 'Opening bank...' : (
            <>
              Approve & Proceed <ExternalLink size={16} />
            </>
          )}
        </KlearButton>
      </div>

      <p className="text-xs text-klear-dark opacity-50 font-cascadia text-center">
        A new window will open to your bank's secure portal
      </p>
    </motion.div>
  );
}
