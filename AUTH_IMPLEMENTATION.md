# Authentication System - Implementation Guide

## 📋 Complete Integration Examples

### Example 1: Enhanced Header Component

```tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { LogoutButton } from '@/components/LogoutButton';
import { KlearLoader } from '@/components/Klear';
import { LayoutDashboard, User } from 'lucide-react';

export default function Header() {
  const { isAuthenticated, user, isLoading } = useAuth();

  return (
    <header className="px-6 py-4 border-b border-klear-dark border-opacity-10">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link href={isAuthenticated ? '/dashboard' : '/'} className="font-mortend font-bold text-xl">
          Klear Spend
        </Link>

        {/* Navigation */}
        {isLoading ? (
          <div className="w-6 h-6">
            <KlearLoader />
          </div>
        ) : isAuthenticated ? (
          <nav className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 text-klear-dark opacity-70 hover:opacity-100 transition-opacity"
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>

            <Link
              href="/profile"
              className="flex items-center gap-2 text-klear-dark opacity-70 hover:opacity-100 transition-opacity"
            >
              <User size={18} />
              <span>{user?.name || 'Profile'}</span>
            </Link>

            <LogoutButton variant="text" />
          </nav>
        ) : (
          <nav className="flex items-center gap-4">
            <Link
              href="/signin"
              className="px-4 py-2 text-klear-dark font-cascadia hover:opacity-70 transition-opacity"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 rounded-lightning bg-klear-purple text-white font-cascadia font-medium hover:opacity-90 transition-opacity"
            >
              Sign Up
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
```

### Example 2: Dashboard Layout with Session Guard

```tsx
import React from 'react';
import { SessionGuard } from '@/components/SessionGuard';
import DashboardNavigation from '@/components/DashboardNavigation';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionGuard>
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="w-64 border-r border-klear-dark border-opacity-10">
          <DashboardNavigation />
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          {children}
        </main>
      </div>
    </SessionGuard>
  );
}
```

### Example 3: Dashboard Navigation with Active Routes

```tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { LogoutButton } from '@/components/LogoutButton';
import {
  LayoutDashboard,
  TrendingUp,
  Target,
  Settings,
  User,
} from 'lucide-react';

export default function DashboardNavigation() {
  const pathname = usePathname();
  const { user } = useAuth();

  const navItems = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/transactions', label: 'Transactions', icon: TrendingUp },
    { href: '/dashboard/investments', label: 'Investments', icon: Target },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    { href: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="p-6 space-y-2">
      {/* User Info */}
      <div className="mb-8 pb-6 border-b border-klear-dark border-opacity-10">
        <p className="text-xs text-klear-dark opacity-60 font-cascadia">Welcome back</p>
        <p className="font-cascadia font-semibold text-klear-dark">{user?.name}</p>
        <p className="text-xs text-klear-dark opacity-60 font-cascadia">{user?.email}</p>
      </div>

      {/* Navigation Items */}
      {navItems.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 px-4 py-3 rounded-lightning transition-all ${
              isActive
                ? 'bg-klear-purple text-white font-medium'
                : 'text-klear-dark opacity-70 hover:opacity-100 hover:bg-klear-dark hover:bg-opacity-5'
            }`}
          >
            <Icon size={18} />
            <span className="font-cascadia">{label}</span>
          </Link>
        );
      })}

      {/* Logout */}
      <div className="mt-8 pt-6 border-t border-klear-dark border-opacity-10">
        <LogoutButton variant="text" className="w-full justify-start px-4" />
      </div>
    </nav>
  );
}
```

### Example 4: Protected Profile Page

```tsx
import React from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';

function ProfileContent() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-mortend font-bold mb-8">Your Profile</h1>

      {/* Profile sections */}
      <div className="space-y-6">
        <div className="bg-white rounded-lightning border border-klear-dark border-opacity-10 p-6">
          <h2 className="text-lg font-cascadia font-semibold mb-4">Account Information</h2>
          {/* Form content */}
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}
```

### Example 5: Sign Up Page with Verification

```tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { KlearCard, KlearButton, KlearHeader } from '@/components/Klear';
import { useEmailValidator, usePasswordValidator } from '@/hooks/useAuthHooks';
import Link from 'next/link';

export default function SignUpPage() {
  const router = useRouter();
  const validateEmail = useEmailValidator();
  const validatePassword = usePasswordValidator();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!validateEmail(formData.email)) newErrors.email = 'Invalid email';
    if (formData.password.length < 8) newErrors.password = 'Password must be 8+ characters';
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Signup failed');

      setSuccess(true);
      setTimeout(() => {
        router.push('/signin?verified=false&message=verify-email');
      }, 2000);
    } catch (error: any) {
      setErrors({ submit: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-klear-off-white to-klear-yellow bg-opacity-30 flex flex-col">
      <KlearHeader />

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <KlearCard className="space-y-6">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-mortend font-bold">Create Account</h1>
              <p className="text-klear-dark opacity-70 font-cascadia">
                Start your financial journey with Klear Spend
              </p>
            </div>

            {success ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="p-6 rounded-lightning bg-green-100 border-2 border-green-300 text-center"
              >
                <p className="text-green-700 font-cascadia font-medium">
                  Account created! Check your email to verify.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Form fields */}
                <div>
                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lightning border border-klear-dark border-opacity-20 font-cascadia"
                  />
                  {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name}</p>}
                </div>

                <div>
                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lightning border border-klear-dark border-opacity-20 font-cascadia"
                  />
                  {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email}</p>}
                </div>

                <div>
                  <input
                    type="password"
                    name="password"
                    placeholder="Password (8+ characters)"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lightning border border-klear-dark border-opacity-20 font-cascadia"
                  />
                  {errors.password && <p className="text-red-600 text-sm mt-1">{errors.password}</p>}
                </div>

                <div>
                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm Password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lightning border border-klear-dark border-opacity-20 font-cascadia"
                  />
                  {errors.confirmPassword && (
                    <p className="text-red-600 text-sm mt-1">{errors.confirmPassword}</p>
                  )}
                </div>

                {errors.submit && (
                  <div className="p-4 rounded-lightning bg-red-100 border-2 border-red-300 text-red-700 text-sm">
                    {errors.submit}
                  </div>
                )}

                <KlearButton
                  type="submit"
                  disabled={loading}
                  className="w-full"
                >
                  {loading ? 'Creating Account...' : 'Sign Up'}
                </KlearButton>
              </form>
            )}

            <div className="text-center">
              <p className="text-klear-dark opacity-70 font-cascadia text-sm">
                Already have an account?{' '}
                <Link href="/signin" className="font-semibold text-klear-purple hover:underline">
                  Sign In
                </Link>
              </p>
            </div>
          </KlearCard>
        </motion.div>
      </div>
    </div>
  );
}
```

## 🎯 Key Points to Remember

1. **Always wrap app with Providers** - AuthProvider must be in Providers.tsx
2. **Use useAuth() in client components** - Only in 'use client' components
3. **SessionGuard for protected layouts** - Shows loader while checking auth
4. **ProtectedRoute for protected pages** - Prevents render until auth confirmed
5. **LogoutButton for logout UI** - Handles all logout logic
6. **Middleware protects routes server-side** - First line of defense

## ✅ Testing Checklist

- [ ] Signup flow creates account and sends verification
- [ ] Email verification allows login
- [ ] Login redirects to dashboard
- [ ] Already logged-in users redirected from login page
- [ ] Logout clears session and redirects
- [ ] Protected routes accessible only with auth
- [ ] Session persists after page reload
- [ ] Session syncs across multiple tabs
- [ ] Onboarding shows for first-time users only
