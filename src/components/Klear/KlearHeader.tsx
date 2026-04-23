'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Menu, X } from 'lucide-react';
import Link from 'next/link';

interface KlearHeaderProps {
  showLogo?: boolean;
  rightContent?: React.ReactNode;
  sticky?: boolean;
}

export default function KlearHeader({
  showLogo = true,
  rightContent,
  sticky = true,
}: KlearHeaderProps) {
  return (
    <></>
    // <motion.header
    //   initial={{ opacity: 0, y: -20 }}
    //   animate={{ opacity: 1, y: 0 }}
    //   className={`${sticky ? 'sticky top-0 z-50' : ''} backdrop-blur-md bg-klear-off-white bg-opacity-80 border-b-2 border-klear-purple border-opacity-20`}
    // >
    //   <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    //     <div className="flex items-center justify-between h-16">
    //       {/* Logo */}
    //       {showLogo && (
    //         <Link href="/" className="flex items-center gap-2 group">
    //           <motion.div
    //             whileHover={{ rotate: 20 }}
    //             className="text-klear-yellow"
    //           >
    //             <Zap size={28} className="group-hover:animate-lightning" />
    //           </motion.div>
    //           <span className="text-xl font-mortend font-bold bg-linear-to-r from-klear-purple to-klear-dark bg-clip-text text-transparent">
    //             Klear
    //           </span>
    //         </Link>
    //       )}
    //
    //       {/* Right Content */}
    //       <div className="flex items-center gap-4">
    //         {rightContent}
    //       </div>
    //     </div>
    //   </div>
    // </motion.header>
  );
}
