'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface PaymentCardProps {
  cardNumber: string;
  cardName: string;
  cvv: string;
  expiryDate: string;
  cardType: string;
  userName: string;
}

export default function PaymentCard({
  cardNumber,
  cardName,
  cvv,
  expiryDate,
  cardType,
  userName,
}: PaymentCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  const lastFour = cardNumber.slice(-4);
  const maskedNumber = `1111 xxxx xxxx ${lastFour}`;

  // Different colors for different card types
  const getCardStyle = (type: string) => {
    switch (type?.toUpperCase()) {
      case 'PLATINUM':
        return {
          gradient: 'linear-gradient(to bottom right, rgb(31, 41, 55), rgb(88, 28, 135), rgb(31, 41, 55))',
          accentColor: '#e879f9',
          chipColor: '#a78bfa',
          chipBorderColor: '#9333ea',
          logo1: '#a78bfa',
          logo2: '#d8b4fe',
        };
      case 'GOLD':
        return {
          gradient: 'linear-gradient(to bottom right, rgb(120, 53, 15), rgb(180, 83, 9), rgb(120, 53, 15))',
          accentColor: '#fcd34d',
          chipColor: '#fbbf24',
          chipBorderColor: '#f59e0b',
          logo1: '#fbbf24',
          logo2: '#fcd34d',
        };
      case 'SILVER':
        return {
          gradient: 'linear-gradient(to bottom right, rgb(71, 85, 105), rgb(100, 116, 139), rgb(71, 85, 105))',
          accentColor: '#cbd5e1',
          chipColor: '#cbd5e1',
          chipBorderColor: '#94a3b8',
          logo1: '#cbd5e1',
          logo2: '#e2e8f0',
        };
      case 'BLACK':
        return {
          gradient: 'linear-gradient(to bottom right, rgb(0, 0, 0), rgb(17, 24, 39), rgb(0, 0, 0))',
          accentColor: '#fca5a5',
          chipColor: '#ef4444',
          chipBorderColor: '#dc2626',
          logo1: '#dc2626',
          logo2: '#ea580c',
        };
      default: // STANDARD
        return {
          gradient: 'linear-gradient(to bottom right, rgb(15, 23, 42), rgb(30, 58, 138), rgb(15, 23, 42))',
          accentColor: '#60a5fa',
          chipColor: '#eab308',
          chipBorderColor: '#ca8a04',
          logo1: '#ef4444',
          logo2: '#eab308',
        };
    }
  };

  const cardStyle = getCardStyle(cardType);

  return (
    <div className="flex justify-center items-center bg-transparent w-full">
      <motion.div
        className="w-full sm:w-80 md:w-96 aspect-video sm:aspect-auto sm:h-56 perspective cursor-pointer relative bg-transparent max-w-full"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="w-full h-full relative"
        >
          {/* Front Side */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              background: cardStyle.gradient,
              borderColor: cardStyle.accentColor,
            }}
            className="w-full h-full absolute rounded-2xl sm:rounded-3xl p-4 sm:p-8 text-white shadow-2xl border flex flex-col justify-between"
          >
            {/* Decorative elements */}
            <div style={{ backgroundColor: cardStyle.accentColor }} className="absolute top-0 right-0 w-96 h-96 opacity-10 rounded-full blur-3xl -z-10"></div>

            {/* Type */}
            <div style={{ color: cardStyle.accentColor }} className="text-xs sm:text-sm font-bold uppercase tracking-widest">
              {cardType}
            </div>

            {/* Chip */}
            <div style={{ backgroundColor: `${cardStyle.chipColor}50`, borderColor: cardStyle.chipBorderColor }} className="w-12 sm:w-16 h-10 sm:h-12 rounded-lg border-2 flex items-center justify-center">
              <div className="grid grid-cols-4 gap-1">
                {[...Array(8)].map((_, i) => (
                  <div key={i} style={{ backgroundColor: cardStyle.chipBorderColor }} className="w-0.5 sm:w-1 h-0.5 sm:h-1 rounded-full"></div>
                ))}
              </div>
            </div>

            {/* Card Number */}
            <div>
              <p className="text-xs sm:text-sm text-gray-400 mb-1 sm:mb-2">Card Number</p>
              <p className="text-lg sm:text-2xl font-bold tracking-widest">{maskedNumber}</p>
            </div>

            {/* Bottom info */}
            <div className="flex justify-between items-end gap-2">
              <div>
                <p className="text-xs text-gray-400 mb-0.5 sm:mb-1">Cardholder</p>
                <p className="text-sm sm:text-lg font-semibold uppercase truncate">{userName}</p>
              </div>
              <div className="flex gap-2 sm:gap-3 items-end">
                <div>
                  <p className="text-xs text-gray-400">Valid Thru</p>
                  <p className="text-xs sm:text-sm font-bold">{expiryDate}</p>
                </div>
                {/* Logo */}
                <div className="flex gap-1 items-center flex-shrink-0">
                  <div style={{ backgroundColor: cardStyle.logo1 }} className="w-5 sm:w-6 h-5 sm:h-6 rounded-full"></div>
                  <div style={{ backgroundColor: cardStyle.logo2 }} className="w-5 sm:w-6 h-5 sm:h-6 rounded-full -ml-1.5 sm:-ml-2"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Back Side */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              background: cardStyle.gradient,
              borderColor: cardStyle.accentColor,
            }}
            className="w-full h-full absolute rounded-2xl sm:rounded-3xl p-4 sm:p-8 text-white shadow-2xl border flex flex-col justify-between"
          >
            {/* Decorative elements */}
            <div style={{ backgroundColor: cardStyle.accentColor }} className="absolute top-0 right-0 w-96 h-96 opacity-10 rounded-full blur-3xl -z-10"></div>

            {/* Magnetic strip */}
            <div className="w-full h-8 sm:h-12 bg-gray-900 rounded-lg mt-2 sm:mt-4"></div>

            {/* CVV Section */}
            <div className="bg-white/10 p-3 sm:p-4 rounded-lg backdrop-blur-sm border border-white/10">
              <p className="text-xs text-gray-400 mb-1 sm:mb-2">Card Security Code</p>
              <p className="text-xl sm:text-2xl font-mono font-bold tracking-widest">{cvv}</p>
            </div>

            {/* Card Name */}
            <div>
              <p className="text-xs text-gray-400 mb-0.5 sm:mb-1">Bank Name</p>
              <p className="text-lg sm:text-xl font-semibold truncate">{cardName}</p>
            </div>

            {/* Click to flip hint */}
            <p className="text-xs text-gray-500 text-center">Click card to flip</p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
