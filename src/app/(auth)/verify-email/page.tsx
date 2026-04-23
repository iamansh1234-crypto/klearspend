'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, CheckCircle, Zap } from 'lucide-react';
import { KlearButton, KlearCard, KlearLoader, KlearHeader } from '@/components/Klear';

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';
  const prefilledToken = searchParams.get('token') || '';

  const [token, setToken] = useState(prefilledToken);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(t => t - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  // Auto-verify when token is present in URL
  useEffect(() => {
    if (prefilledToken && email && !loading && !success) {
      setLoading(true);
      verifyEmailToken(email, prefilledToken);
    }
  }, [prefilledToken, email]);

  // Verify email token
  const verifyEmailToken = async (userEmail: string, verificationToken: string) => {
    try {
      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          token: verificationToken.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Verification failed. Try again?');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/signin');
      }, 2000);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!token.trim()) {
        throw new Error('Enter your verification code, smart one.');
      }

      await verifyEmailToken(email, token);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setResendLoading(true);

    try {
      const response = await fetch('/api/auth/request-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Resend failed. Try again?');
      }

      setTimer(60);
      setError('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-klear-off-white via-klear-off-white to-klear-yellow bg-opacity-30 flex flex-col">
      <KlearHeader />

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Success State */}
          {success ? (
            <KlearCard className="text-center space-y-6">
              <motion.div
                animate={{ scale: [1, 1.1, 1], rotate: [0, 5, 0] }}
                transition={{ duration: 1 }}
              >
                <CheckCircle size={64} className="mx-auto text-green-500" />
              </motion.div>
              <div>
                <h2 className="text-2xl font-mortend font-bold text-klear-dark mb-2">
                  You're verified!
                </h2>
                <p className="text-klear-dark opacity-70 font-cascadia">
                  Welcome to Klear. Redirecting you now...
                </p>
              </div>
            </KlearCard>
          ) : (
            <KlearCard className="space-y-6">
              {/* Header */}
              <motion.div
                animate={{ rotate: [0, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="flex justify-center"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-klear-yellow to-klear-purple flex items-center justify-center">
                  <Mail size={32} className="text-white" />
                </div>
              </motion.div>

              <div className="text-center">
                <h2 className="text-2xl font-mortend font-bold text-klear-dark mb-2">
                  Check your email
                </h2>
                <p className="text-klear-dark opacity-70 font-cascadia">
                  We sent a code to <span className="font-semibold">{email}</span>
                </p>
              </div>

              {/* Input */}
              {!loading && (
                <form onSubmit={handleVerify} className="space-y-4">
                  <div>
                    <label htmlFor="token" className="block text-sm font-cascadia font-semibold text-klear-dark mb-2">
                      Verification Code
                    </label>
                    <input
                      id="token"
                      type="text"
                      value={token}
                      onChange={(e) => setToken(e.target.value.toUpperCase())}
                      placeholder="e.g., ABC123"
                      maxLength={6}
                      className="w-full text-center text-2xl font-cascadia font-bold tracking-widest border-2 border-klear-purple border-opacity-30 bg-white rounded-lightning px-4 py-3 text-klear-dark focus:border-klear-purple focus:outline-none transition-all"
                    />
                  </div>

                  {/* Error */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-red-100 border border-red-300 rounded-lg text-sm text-red-700 font-cascadia"
                    >
                      {error}
                    </motion.div>
                  )}

                  {/* Button */}
                  <KlearButton
                    type="submit"
                    variant="primary"
                    fullWidth
                    showLightning
                    disabled={loading || !token.trim()}
                  >
                    Verify Now
                  </KlearButton>
                </form>
              )}

              {loading && (
                <div className="py-8">
                  <KlearLoader text="Verifying..." variant="lightning" />
                </div>
              )}

              {/* Resend */}
              <div className="text-center">
                <p className="text-klear-dark opacity-70 font-cascadia text-sm mb-3">
                  Didn't get the code?
                </p>
                <KlearButton
                  variant="outline"
                  onClick={handleResend}
                  disabled={timer > 0 || resendLoading}
                  fullWidth
                >
                  {timer > 0 ? `Resend in ${timer}s` : 'Resend Code'}
                </KlearButton>
              </div>
            </KlearCard>
          )}
        </motion.div>
      </div>
    </div>
  );
}
