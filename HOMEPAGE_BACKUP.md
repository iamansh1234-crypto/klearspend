# Homepage Backup (Original Landing Page)

**Date Backed Up:** After implementing Onboarding Flow as primary entry point

**Original Location:** `src/app/page.tsx`

**Purpose:** This was the original landing page that showcased Klear Spend features. It has been replaced with the OnboardingFlow component to provide a better first-time user experience.

## Component: LandingPage

### Overview
The original homepage was a beautiful landing page showcasing 6 key Klear Spend features with:
- Hero section with animated icon and gradient text
- Feature grid displaying core capabilities
- Stats section highlighting key benefits
- Multiple CTA buttons for signup/signin

### Key Features Displayed
1. **Manual Entry** - Quick expense logging capability
2. **Kash AI** - AI-powered financial insights
3. **Analytics** - Beautiful spending charts and visualizations
4. **Health Score** - Financial wellness tracking
5. **Your Privacy** - Data privacy assurance
6. **Secure** - Bank-level security

### Design Elements
- Color scheme: Purple and yellow gradients (klear-purple, klear-yellow)
- Typography: Mortend font for headers, Cascadia for body text
- Animations: Framer Motion spring transitions, rotating icons, pulsing dividers
- Layout: Responsive grid (1 col mobile, 2 cols tablet, 3 cols desktop)
- Effects: Backdrop blur, glassomorphism, background glows

### CTA Buttons
- "Start Free Now" (primary) → `/signup`
- "Sign In" (secondary) → `/signin`
- "Create Free Account →" (secondary in stats section) → `/signup`

## Complete Original Code

```tsx
'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Zap, Sparkles, TrendingUp, Shield, Wallet, Lock } from 'lucide-react';
import { KlearButton, KlearCard, KlearHeader } from '@/components/Klear';

export default function LandingPage() {
  const router = useRouter();

  const features = [
    {
      icon: <Wallet className="w-8 h-8" />,
      title: 'Manual Entry',
      desc: 'Log expenses in seconds. Stay in control of your money.',
      color: 'from-klear-purple to-klear-purple-600',
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: 'Kash AI',
      desc: 'Smart insights powered by AI. Understand your patterns.',
      color: 'from-klear-yellow to-orange-400',
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: 'Analytics',
      desc: 'Beautiful charts. See where your money really goes.',
      color: 'from-klear-purple-600 to-klear-purple',
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'Health Score',
      desc: 'Track your financial wellness month over month.',
      color: 'from-klear-yellow to-klear-yellow',
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Your Privacy',
      desc: 'Your data is yours. No tracking. 100% private.',
      color: 'from-klear-purple to-klear-dark',
    },
    {
      icon: <Lock className="w-8 h-8" />,
      title: 'Secure',
      desc: 'Bank-level security. Your money, protected.',
      color: 'from-klear-purple-700 to-klear-purple-800',
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-klear-off-white via-klear-off-white to-klear-yellow">
      <KlearHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-10 pt-8 relative z-10"
        >
          {/* Background glow effect */}
          <div className="absolute inset-0 -z-10 blur-3xl">
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-96 h-96 bg-klear-purple/15 rounded-full" />
          </div>

          <div className="space-y-6">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="inline-block p-3 bg-linear-to-br from-klear-yellow to-orange-400 rounded-full"
            >
              <Zap size={72} className="text-white drop-shadow-xl" />
            </motion.div>

            <h1 className="text-7xl md:text-8xl font-mortend font-bold text-transparent bg-linear-to-r from-klear-purple to-klear-dark bg-clip-text leading-tight">
              Money made clear
            </h1>

            <p className="text-2xl md:text-3xl text-klear-dark font-mortend font-bold max-w-3xl mx-auto">
              Build your financial future without stress. Track, understand, and grow. Your way.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-6 justify-center pt-6">
            <KlearButton
              variant="primary"
              size="lg"
              onClick={() => router.push('/signup')}
              showLightning
            >
              Start Free Now
            </KlearButton>
            <KlearButton
              variant="secondary"
              size="lg"
              onClick={() => router.push('/signin')}
            >
              Sign In
            </KlearButton>
          </div>

          <motion.div
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="text-sm font-cascadia text-klear-dark opacity-50 pt-4"
          >
            ✨ 100% free. Forever. No subscriptions.
          </motion.div>
        </motion.section>

        {/* Lightning Divider */}
        <motion.div
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="h-1 bg-linear-to-r from-transparent via-klear-purple to-transparent rounded-full"
        />

        {/* Features Grid */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-12"
        >
          <div className="text-center space-y-4">
            <h2 className="text-5xl md:text-6xl font-mortend font-bold text-transparent bg-linear-to-r from-klear-purple to-klear-dark bg-clip-text">
              Why Klear?
            </h2>
            <p className="text-2xl text-klear-purple font-mortend font-bold max-w-3xl mx-auto">
              Powerful features designed for your financial clarity
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.1 }}
              >
                <KlearCard hoverable className="space-y-6 h-full group">
                  <div className="w-16 h-16 rounded-xl bg-linear-to-br from-klear-purple to-klear-yellow flex items-center justify-center text-white group-hover:scale-125 group-hover:shadow-2xl transition-all">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="text-2xl font-mortend font-bold text-klear-dark mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-lg text-klear-dark font-cascadia font-semibold">
                      {feature.desc}
                    </p>
                  </div>
                </KlearCard>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Stats Section */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-linear-to-br from-klear-purple via-klear-purple to-klear-dark rounded-3xl p-16 text-white space-y-12 shadow-2xl relative"
        >
          {/* Background glow */}
          <motion.div
            className="absolute inset-0 -z-10 blur-3xl rounded-3xl"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <div className="w-96 h-96 bg-klear-yellow/20 rounded-full absolute -top-48 -right-48" />
          </motion.div>

          <div className="text-center space-y-4 relative z-10">
            <h3 className="text-5xl md:text-6xl font-mortend font-bold ">
              Start your journey today
            </h3>
            <p className="text-2xl font-mortend font-bold ">
              Money is a superpower. Let's use yours wisely.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-8 text-center relative z-10">
            <motion.div
              whileHover={{ scale: 1.08 }}
              className="space-y-3 p-6 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20"
            >
              <div className="text-5xl font-mortend font-bold">100%</div>
              <div className="text-xl font-mortend font-bold opacity-90">Free Forever</div>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.08 }}
              className="space-y-3 p-6 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20"
            >
              <div className="text-5xl font-mortend font-bold">0</div>
              <div className="text-xl font-mortend font-bold opacity-90">Ads Ever</div>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.08 }}
              className="space-y-3 p-6 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20"
            >
              <div className="text-5xl font-mortend font-bold">∞</div>
              <div className="text-xl font-mortend font-bold opacity-90">Possibilities</div>
            </motion.div>
          </div>

          <div className="flex justify-center pt-6 relative z-10">
            <KlearButton
              variant="secondary"
              size="lg"
              onClick={() => router.push('/signup')}
            >
              Create Free Account →
            </KlearButton>
          </div>
        </motion.section>

        {/* Footer CTA */}
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="relative text-center py-12 px-6 rounded-3xl border-2 border-klear-purple/30 bg-gradient-to-r from-klear-purple/5 via-klear-yellow/5 to-klear-purple/5 shadow-lg shadow-klear-purple/10"
        >
          <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />
          <p className="text-2xl font-mortend font-bold bg-linear-to-r from-klear-purple to-klear-dark bg-clip-text  mb-2">
            © 2026 Klear Spend
          </p>
          <p className="text-klear-dark font-cascadia text-lg font-semibold">
            Money made clear.
          </p>
          <p className="mt-3 text-sm text-klear-purple/70 font-cascadia tracking-wide">
            Built with 💜 for smart spenders
          </p>
        </motion.div>
      </div>
    </div>
  );
}
```

## Restoration Instructions

If you want to restore this landing page in the future, simply:
1. Copy the code above
2. Paste it back into `src/app/page.tsx`
3. The component will render as the homepage again

## Configuration Notes

- Used `KlearHeader` component which may be commented out in current dark theme
- Color references: `klear-off-white`, `klear-purple`, `klear-yellow`, `klear-dark` (from Tailwind config)
- Font references: `font-mortend`, `font-cascadia` (custom fonts from CSS)
- All animations use Framer Motion with smooth transitions
- Responsive design works across mobile, tablet, and desktop (breakpoints: sm, md, lg)

## Why This Was Replaced

The onboarding flow provides a better first-time user experience by:
- Guiding new users through app capabilities step-by-step
- Creating engagement through interactive screens
- Building context before showing the main dashboard
- Matching modern fintech app patterns (Google Pay, Paytm, PhonePe style)

The homepage was valuable for external marketing but the onboarding serves the internal user journey better.
