'use client';

import React, { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { motion } from 'framer-motion';
import { User, Download, Heart, Settings, Zap, LogOut } from 'lucide-react';
import { KlearButton, KlearCard, KlearHeader } from '@/components/Klear';

export default function ProfilePage() {
  const { data: session } = useSession();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!session?.user?.id) return;

      try {
        const response = await fetch(`/api/users/${session.user.id}`);
        const data = await response.json();
        setUserData(data.user);
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [session?.user?.id]);

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      const response = await fetch('/api/export-pdf', {
        method: 'POST',
      });

      if (!response.ok) throw new Error('Failed to export PDF');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `klear-report-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Failed to export. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-klear-off-white via-klear-off-white to-klear-yellow bg-opacity-30">
      <KlearHeader />

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">

        {/* Profile Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <KlearCard className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">

            <div className="flex items-start gap-6">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-klear-purple to-klear-yellow flex items-center justify-center text-white">
                <User size={48} />
              </div>

              <div>
                <h1 className="text-3xl font-bold text-klear-dark mb-2">
                  {session?.user?.name || 'User'}
                </h1>
                <p className="text-klear-dark opacity-70 mb-3">
                  {session?.user?.email}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">

              {/* Export Button */}
              <KlearButton
                variant="secondary"
                onClick={handleExportPDF}
                disabled={exporting}
              >
                <Download size={18} />
                {exporting ? 'Exporting...' : 'Export Report'}
              </KlearButton>

              {/* ✅ FIXED SIGN OUT BUTTON */}
              <KlearButton
                variant="outline"
                onClick={() => signOut({ callbackUrl: '/signin' })}
              >
                <LogOut size={18} />
                Sign Out
              </KlearButton>

            </div>
          </KlearCard>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <KlearCard>
            <p>Account Status</p>
            <p className="text-xl font-bold">Verified ✓</p>
          </KlearCard>

          <KlearCard>
            <p>Total Transactions</p>
            <p className="text-xl font-bold">
              {userData?.transactionCount || 0}
            </p>
          </KlearCard>

          <KlearCard>
            <p>Member Status</p>
            <p className="text-xl font-bold">Premium</p>
          </KlearCard>
        </motion.div>

      </div>
    </div>
  );
}