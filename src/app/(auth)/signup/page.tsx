'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, Sparkles } from 'lucide-react';
import bcryptjs from 'bcryptjs';
import { KlearButton, KlearCard, KlearHeader, KlearLoader } from '@/components/Klear';

export default function SignUpPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    country: '+91',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validation
      if (!formData.name || !formData.email || !formData.phone || !formData.password) {
        throw new Error('All fields required. Fill them in quick!');
      }

      if (formData.password !== formData.confirmPassword) {
        throw new Error('Passwords gotta match!');
      }

      if (formData.password.length < 6) {
        throw new Error('At least 6 characters. Make it strong!');
      }

      // Hash password
      const hashedPassword = await bcryptjs.hash(formData.password, 10);

      // Send to signup API
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          country: formData.country,
          passwordHash: hashedPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'That didn\'t work. Try again?');
      }

      // Redirect to verification page
      router.push(`/verify-email?email=${encodeURIComponent(formData.email)}`);
    } catch (err: any) {
      setError(err.message);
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
                  animate={{ rotate: [0, 15, -15, 0], y: [0, -5, 5, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                  className="w-16 h-16 rounded-full bg-gradient-to-br from-klear-yellow to-klear-purple flex items-center justify-center"
                >
                  <Sparkles size={32} className="text-white" />
                </motion.div>
              </div>
              <div>
                <h1 className="text-3xl font-mortend font-bold text-klear-dark mb-2">
                  Money Made Clear
                </h1>
                <p className="text-klear-dark opacity-70 font-cascadia">
                  Join thousands building smarter financial futures.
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
                {/* Name */}
                <div>
                  <label htmlFor="name" className="block text-sm font-cascadia font-semibold text-klear-dark mb-2">
                    Full Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    className="w-full px-4 py-3 border-2 border-klear-purple border-opacity-30 bg-white rounded-lightning text-klear-dark placeholder-klear-dark placeholder-opacity-50 font-cascadia focus:border-klear-purple focus:outline-none transition-all"
                    required
                  />
                </div>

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

                {/* Phone */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label htmlFor="country" className="block text-sm font-cascadia font-semibold text-klear-dark mb-2">
                      Country
                    </label>
                    <select
                      id="country"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      className="w-full px-3 py-3 text-sm border-2 border-klear-purple border-opacity-30 bg-white rounded-lightning text-klear-dark font-cascadia focus:border-klear-purple focus:outline-none transition-all"
                    >
                      <option value="+91">+91 IN</option>
                      <option value="+1">+1 US</option>
                      <option value="+44">+44 UK</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label htmlFor="phone" className="block text-sm font-cascadia font-semibold text-klear-dark mb-2">
                      Phone
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="9876543210"
                      className="w-full px-4 py-3 border-2 border-klear-purple border-opacity-30 bg-white rounded-lightning text-klear-dark placeholder-klear-dark placeholder-opacity-50 font-cascadia focus:border-klear-purple focus:outline-none transition-all"
                      required
                    />
                  </div>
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

                {/* Confirm Password */}
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-cascadia font-semibold text-klear-dark mb-2">
                    Confirm Password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 border-2 border-klear-purple border-opacity-30 bg-white rounded-lightning text-klear-dark placeholder-klear-dark placeholder-opacity-50 font-cascadia focus:border-klear-purple focus:outline-none transition-all"
                    required
                  />
                </div>

                {/* Submit Button */}
                <KlearButton
                  type="submit"
                  variant="primary"
                  fullWidth
                  showLightning
                  disabled={loading}
                >
                  Start Your Journey →
                </KlearButton>
              </form>
            ) : (
              <div className="py-12 flex justify-center">
                <KlearLoader text="Creating your account..." variant="lightning" />
              </div>
            )}

            {/* Sign In Link */}
            <div className="text-center">
              <p className="text-klear-dark opacity-70 font-cascadia text-sm">
                Already have an account?{' '}
                <Link href="/signin" className="font-semibold text-klear-purple hover:text-klear-purple-600 transition-colors">
                  Sign In →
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
