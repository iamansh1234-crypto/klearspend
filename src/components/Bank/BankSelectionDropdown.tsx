'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { KlearButton } from '@/components/Klear';
import { ArrowLeft, Search, Check } from 'lucide-react';

interface BankSelectionDropdownProps {
  selectedBank: string;
  onSelect: (bank: string) => void;
  onBack: () => void;
}

// Major Indian banks supporting Account Aggregator
const BANKS = [
  { code: 'HDFC', name: 'HDFC Bank', logo: '🏦' },
  { code: 'ICIC', name: 'ICICI Bank', logo: '🏦' },
  { code: 'SBIN', name: 'State Bank of India', logo: '🏦' },
  { code: 'AXIS', name: 'Axis Bank', logo: '🏦' },
  { code: 'KTKM', name: 'Kotak Mahindra Bank', logo: '🏦' },
  { code: 'IDFB', name: 'IDFC First Bank', logo: '🏦' },
  { code: 'AUBL', name: 'AU Small Finance', logo: '🏦' },
  { code: 'SCBL', name: 'Standard Chartered', logo: '🏦' },
  { code: 'HSBC', name: 'HSBC Bank', logo: '🏦' },
  { code: 'BKID', name: 'Bank of India', logo: '🏦' },
  { code: 'UBIN', name: 'Union Bank of India', logo: '🏦' },
  { code: 'CITI', name: 'Citibank', logo: '🏦' },
  { code: 'INDB', name: 'IndusInd Bank', logo: '🏦' },
  { code: 'YESB', name: 'Yes Bank', logo: '🏦' },
  { code: 'AIRP', name: 'Airtel Payments Bank', logo: '🏦' },
];

export function BankSelectionDropdown({ selectedBank, onSelect, onBack }: BankSelectionDropdownProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBanks = BANKS.filter(bank =>
    bank.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    bank.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (bankCode: string) => {
    onSelect(bankCode);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div>
        <h3 className="text-xl font-mortend font-bold text-klear-dark mb-2">
          Select Your Bank
        </h3>
        <p className="text-klear-dark opacity-70 font-cascadia text-sm">
          All RBI-authorized banks are supported
        </p>
      </div>

      {/* Search Input */}
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search bank name..."
          className="w-full pl-10 pr-4 py-3 rounded-lightning border-2 border-klear-dark border-opacity-20 font-cascadia focus:outline-none focus:border-klear-purple focus:border-opacity-40"
        />
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-klear-dark opacity-40" />
      </div>

      {/* Bank List */}
      <div className="max-h-80 overflow-y-auto space-y-2">
        {filteredBanks.length > 0 ? (
          filteredBanks.map(bank => (
            <motion.button
              key={bank.code}
              onClick={() => handleSelect(bank.code)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full p-4 rounded-lightning border-2 transition-all flex items-center justify-between ${
                selectedBank === bank.code
                  ? 'border-klear-purple bg-klear-purple bg-opacity-10'
                  : 'border-klear-dark border-opacity-10 hover:border-klear-purple hover:border-opacity-30'
              }`}
            >
              <span className="font-cascadia text-klear-dark font-medium">
                {bank.logo} {bank.name}
              </span>
              {selectedBank === bank.code && (
                <Check size={20} className="text-klear-purple" />
              )}
            </motion.button>
          ))
        ) : (
          <div className="text-center py-8">
            <p className="text-klear-dark opacity-60 font-cascadia">
              No banks found. Try another search.
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex gap-3 pt-4">
        <KlearButton
          variant="secondary"
          onClick={onBack}
          className="flex-1 flex items-center justify-center gap-2"
        >
          <ArrowLeft size={16} />
          Back
        </KlearButton>
        <KlearButton
          onClick={() => handleSelect(selectedBank)}
          disabled={!selectedBank}
          className="flex-1"
        >
          Continue
        </KlearButton>
      </div>
    </motion.div>
  );
}
