'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, LogIn } from 'lucide-react';
import { KlearButton, KlearCard, KlearHeader, KlearLoader } from '@/components/Klear';

export default function SignInPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: true,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        rememberMe: formData.rememberMe,
        redirect: false,
      });

      if (result?.error) {
        throw new Error(result.error);
      }

      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'That didn\'t work. Check your email and password?');
    } finally {
      setLoading(false);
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
          <KlearCard className="space-y-8">
            {/* Header */}
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5 }}
              className="text-center space-y-4"
            >
              <div className="flex justify-center">
                <motion.div
                  animate={{ rotate: [0, 15, -15, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-16 h-16 rounded-full bg-gradient-to-br from-klear-yellow to-klear-purple flex items-center justify-center"
                >
                  <Zap size={32} className="text-white" />
                </motion.div>
              </div>
              <div>
                <h1 className="text-3xl font-mortend font-bold text-klear-dark mb-2">
                  Your Money, Handled Right
                </h1>
                <p className="text-klear-dark opacity-70 font-cascadia">
                  Sign back in and keep building your financial future.
                </p>
              </div>
            </motion.div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-lightning bg-red-100 border-2 border-red-300 text-red-700 text-sm font-cascadia"
              >
                {error}
              </motion.div>
            )}

            {/* Form */}
            {!loading ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-sm font-cascadia font-semibold text-klear-dark mb-2">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 border-2 border-klear-purple border-opacity-30 bg-white rounded-lightning text-klear-dark placeholder-klear-dark placeholder-opacity-50 font-cascadia focus:border-klear-purple focus:outline-none transition-all"
                    required
                  />
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="password" className="block text-sm font-cascadia font-semibold text-klear-dark mb-2">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 border-2 border-klear-purple border-opacity-30 bg-white rounded-lightning text-klear-dark placeholder-klear-dark placeholder-opacity-50 font-cascadia focus:border-klear-purple focus:outline-none transition-all"
                    required
                  />
                </div>

                {/* Remember Me */}
                <div className="flex items-center gap-3">
                  <input
                    id="rememberMe"
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                    className="w-5 h-5 rounded-lg border-2 border-klear-purple accent-klear-purple cursor-pointer"
                  />
                  <label htmlFor="rememberMe" className="text-sm font-cascadia text-klear-dark cursor-pointer">
                    Keep me signed in
                  </label>
                </div>

                {/* Submit Button */}
                <KlearButton
                  type="submit"
                  variant="primary"
                  fullWidth
                  showLightning
                  disabled={loading}
                >
                  Sign In Securely
                </KlearButton>
              </form>
            ) : (
              <div className="py-12 flex justify-center">
                <KlearLoader text="Signing you in..." variant="lightning" />
              </div>
            )}

            {/* Sign Up Link */}
            <div className="text-center">
              <p className="text-klear-dark opacity-70 font-cascadia text-sm">
                New to Klear?{' '}
                <Link href="/signup" className="font-semibold text-klear-purple hover:text-klear-purple-600 transition-colors">
                  Join Now →
                </Link>
              </p>
            </div>
          </KlearCard>

          {/* Decorative Element */}
          <motion.div
            animate={{ opacity: [0.1, 0.3, 0.1] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="mt-8 text-center text-klear-yellow"
          >
            <Zap size={40} className="mx-auto opacity-50" />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
