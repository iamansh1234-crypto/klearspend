'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { LayoutDashboard, Wallet, TrendingUp, Settings, LogOut } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { signOut } from 'next-auth/react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  onClick?: () => void;
}

interface KlearNavProps {
  items?: NavItem[];
  vertical?: boolean;
}

export default function KlearNav({ 
  items,
  vertical = false 
}: KlearNavProps) {
  const { data: session } = useSession();

  const defaultItems: NavItem[] = [
    { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: 'Transactions', href: '/transactions', icon: <Wallet size={20} /> },
    { label: 'Investments', href: '/investments', icon: <TrendingUp size={20} /> },
    { label: 'Profile', href: '/profile', icon: <Settings size={20} /> },
    { 
      label: 'Sign Out', 
      href: '#', 
      icon: <LogOut size={20} />,
      onClick: () => signOut({ redirectTo: '/signin' })
    },
  ];

  const navItems = items || defaultItems;
  const containerClass = vertical ? 'flex flex-col gap-2' : 'flex gap-4';
  const itemClass = vertical 
    ? 'flex items-center gap-2 p-3 rounded-lightning hover:bg-klear-purple hover:bg-opacity-20 transition-all' 
    : 'flex items-center gap-2 p-2 rounded-lg hover:bg-klear-purple hover:bg-opacity-20 transition-all';

  return (
    <nav className={containerClass}>
      {navItems.map((item, index) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, x: vertical ? -10 : 0 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.05 }}
        >
          {item.onClick ? (
            <motion.button
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              onClick={item.onClick}
              className={`${itemClass} w-full text-left text-klear-dark font-cascadia font-semibold text-sm cursor-pointer`}
            >
              {item.icon}
              {item.label}
            </motion.button>
          ) : (
            <Link href={item.href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={`${itemClass} text-klear-dark font-cascadia font-semibold text-sm`}
              >
                {item.icon}
                {item.label}
              </motion.div>
            </Link>
          )}
        </motion.div>
      ))}
    </nav>
  );
}
