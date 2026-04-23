'use client';

import React, { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

type ExtendedUser = {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  phoneNumber?: string;
  phone?: string;
};

export default function Header() {
  const { data: session, update: updateSession } = useSession();
  const user = (session?.user as ExtendedUser) || {};
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileModal, setShowMobileModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [mobileNumber, setMobileNumber] = useState(user?.phoneNumber || user?.phone || '');
  const [updatingMobile, setUpdatingMobile] = useState(false);

  const handleUpdateMobile = async () => {
    if (!mobileNumber.trim()) {
      alert('Please enter a valid mobile number');
      return;
    }

    const cleanedNumber = mobileNumber.replace(/\D/g, '');
    if (cleanedNumber.length < 10) {
      alert('❌ Phone number must contain at least 10 digits');
      return;
    }

    setUpdatingMobile(true);
    try {
      const userId = user?.id;
      console.log('Updating phone for user ID:', userId);
      
      if (!userId) {
        alert('❌ User session not found. Please refresh the page.');
        return;
      }

      const response = await fetch(`/api/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: mobileNumber }),
      });

      if (response.ok) {
        const data = await response.json();
        await updateSession({ phoneNumber: mobileNumber });
        alert('✅ Mobile number updated successfully!');
        setShowMobileModal(false);
        setShowDropdown(false);
      } else {
        const errorData = await response.json();
        console.error('API Error:', errorData);
        alert(`❌ ${errorData.error || 'Failed to update mobile number'}`);
      }
    } catch (error) {
      console.error('Error updating mobile:', error);
      alert('❌ Error updating mobile number');
    } finally {
      setUpdatingMobile(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-linear-to-r from-[#1f1535]/95 via-[#2a1f47]/95 to-[#1f1535]/95 backdrop-blur-xl border-b border-purple-500/30">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          {/* Logo */}
            <Link href="/" className="flex items-center gap-2 sm:gap-3 group shrink-0">
            <div className="w-12 sm:w-14 h-12 sm:h-14 rounded-lg bg-gradient-to-br from-klear-purple to-klear-yellow flex items-center justify-center text-white font-bold text-sm sm:text-lg shadow-lg shrink-0">
              <img src="/images/klearlog.png" alt="KLEAR" className="w-10 sm:w-12 h-10 sm:h-12 object-contain" />
            </div>
            <span className="font-mortend font-bold text-lg sm:text-xl text-white/90 group-hover:text-purple-300 transition-all hidden xs:inline">
              KLEAR
            </span>
          </Link>

          {/* Desktop Navigation */}
          {session ? (
            <>
              {/* Desktop Menu */}
              <nav className="hidden md:flex items-center gap-6">
                <Link href="/dashboard" className="text-sm font-semibold text-white/80 hover:text-purple-300 transition">
                  Dashboard
                </Link>
                <Link href="/connect-bank" className="text-sm font-semibold text-white/80 hover:text-purple-300 transition">
                  🏦 Connect Bank
                </Link>
                <Link href="/profile" className="text-sm font-semibold text-white/80 hover:text-purple-300 transition">
                  Profile
                </Link>

                {/* User Menu Desktop */}
                <motion.div className="flex items-center gap-3 border-l border-purple-500/30 pl-6 relative">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="w-8 h-8 rounded-full bg-gradient-to-br from-klear-purple to-klear-yellow flex items-center justify-center text-white text-sm font-bold shadow-lg hover:shadow-xl transition-all cursor-pointer"
                  >
                    {session.user?.name?.[0] || 'U'}
                  </motion.button>

                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {showDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute top-12 right-0 bg-[#1f1535] border border-purple-500/30 rounded-lg shadow-xl overflow-hidden w-48"
                      >
                        <div className="p-3 border-b border-purple-500/20">
                          <p className="text-xs text-white/50 uppercase tracking-widest">Account</p>
                          <p className="text-sm font-semibold text-white/90 mt-1">{session.user?.name}</p>
                          <p className="text-xs text-white/50 truncate">{session.user?.email}</p>
                          <p className="text-xs text-white/50 mt-1">
                            📱 {user?.phoneNumber || user?.phone || 'No mobile set'}
                          </p>
                        </div>
                        
                        <motion.button
                          whileHover={{ backgroundColor: 'rgba(168, 85, 247, 0.1)' }}
                          onClick={() => {
                            setShowMobileModal(true);
                            setShowDropdown(false);
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-white/80 hover:text-purple-300 transition flex items-center gap-2"
                        >
                          📱 Update Mobile
                        </motion.button>

                        <Link href="/profile" className="block">
                          <motion.button
                            whileHover={{ backgroundColor: 'rgba(168, 85, 247, 0.1)' }}
                            onClick={() => setShowDropdown(false)}
                            className="w-full px-4 py-2 text-left text-sm text-white/80 hover:text-purple-300 transition flex items-center gap-2"
                          >
                            👤 Profile
                          </motion.button>
                        </Link>

                        <div className="border-t border-purple-500/20">
                          <motion.button
                            whileHover={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
                            onClick={() => signOut({ callbackUrl: '/' })}
                            className="w-full px-4 py-2 text-left text-sm text-red-400 hover:text-red-300 transition flex items-center gap-2"
                          >
                            🚪 Sign Out
                          </motion.button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </nav>

              {/* Mobile Menu Button */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg hover:bg-purple-500/20 transition"
              >
                <div className="w-6 h-5 flex flex-col justify-between">
                  <motion.span
                    animate={showMobileMenu ? { rotate: 45, y: 10 } : { rotate: 0, y: 0 }}
                    className="w-full h-0.5 bg-white/90 origin-center"
                  />
                  <motion.span
                    animate={showMobileMenu ? { opacity: 0 } : { opacity: 1 }}
                    className="w-full h-0.5 bg-white/90"
                  />
                  <motion.span
                    animate={showMobileMenu ? { rotate: -45, y: -10 } : { rotate: 0, y: 0 }}
                    className="w-full h-0.5 bg-white/90 origin-center"
                  />
                </div>
              </motion.button>
            </>
          ) : (
            <nav className="flex items-center gap-2 sm:gap-4">
              <Link
                href="/signin"
                className="text-xs sm:text-sm font-semibold text-white/80 hover:text-purple-300 transition"
              >
                Sign In
              </Link>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  href="/signup"
                  className="text-xs sm:text-sm font-bold text-white bg-linear-to-r from-klear-purple to-klear-yellow px-3 sm:px-6 py-1.5 sm:py-2 rounded-lg hover:shadow-xl shadow-lg transition-all whitespace-nowrap"
                >
                  Sign Up
                </Link>
              </motion.div>
            </nav>
          )}
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {showMobileMenu && session && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-purple-500/20 bg-gradient-to-br from-[#1f1535] to-[#2a1f47]/80 backdrop-blur-sm"
            >
              <div className="flex flex-col py-4 gap-0">
                <Link
                  href="/dashboard"
                  onClick={() => setShowMobileMenu(false)}
                  className="px-4 py-3 text-sm font-semibold text-white/80 hover:text-purple-300 hover:bg-purple-500/10 transition border-l-2 border-transparent hover:border-purple-400"
                >
                  📊 Dashboard
                </Link>
                <Link
                  href="/connect-bank"
                  onClick={() => setShowMobileMenu(false)}
                  className="px-4 py-3 text-sm font-semibold text-white/80 hover:text-purple-300 hover:bg-purple-500/10 transition border-l-2 border-transparent hover:border-purple-400"
                >
                  🏦 Connect Bank
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setShowMobileMenu(false)}
                  className="px-4 py-3 text-sm font-semibold text-white/80 hover:text-purple-300 hover:bg-purple-500/10 transition border-l-2 border-transparent hover:border-purple-400"
                >
                  👤 Profile
                </Link>
                <button
                  onClick={() => {
                    setShowMobileModal(true);
                    setShowMobileMenu(false);
                  }}
                  className="px-4 py-3 text-sm font-semibold text-white/80 hover:text-purple-300 hover:bg-purple-500/10 transition text-left border-l-2 border-transparent hover:border-purple-400"
                >
                  📱 Update Mobile
                </button>
                <div className="border-t border-purple-500/20 my-2" />
                <button
                  onClick={() => {
                    signOut({ callbackUrl: '/' });
                    setShowMobileMenu(false);
                  }}
                  className="px-4 py-3 text-sm font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition text-left border-l-2 border-transparent hover:border-red-400"
                >
                  🚪 Sign Out
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Number Update Modal */}
      <AnimatePresence>
        {showMobileModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-9999 p-4 top-0 left-0 right-0 bottom-0"
            onClick={() => setShowMobileModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: -50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: -50 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#1f1535] border border-purple-500/30 rounded-lg p-6 w-full max-w-sm shadow-2xl"
            >
              <h3 className="text-lg font-bold text-white/90 mb-4">📱 Update Mobile Number</h3>
              
              <div className="mb-4">
                <label className="block text-sm text-white/60 mb-2">Mobile Number</label>
                <input
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="e.g., +91 98765 43210 or 9876543210"
                  className="w-full px-4 py-2 bg-[#2a1f47] border border-purple-500/30 rounded-lg text-white/90 placeholder-white/30 focus:outline-none focus:border-purple-400 transition"
                />
              </div>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowMobileModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white/90 rounded-lg transition"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleUpdateMobile}
                  disabled={updatingMobile}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-lg hover:shadow-lg transition disabled:opacity-50"
                >
                  {updatingMobile ? '⏳ Saving...' : '✅ Save'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
