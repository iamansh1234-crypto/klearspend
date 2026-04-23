'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PaymentCard from './PaymentCard';
import AddCardModal from './AddCardModal';

interface Card {
  _id: string;
  cardNumber: string;
  cardName: string;
  cvv: string;
  expiryDate: string;
  cardType?: string;
  createdAt: Date;
}

interface CardManagementProps {
  userName: string;
}

export default function CardManagement({ userName }: CardManagementProps) {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);

  // Fetch cards on mount
  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/users/cards');
      const data = await response.json();
      setCards(data.cards || []);
    } catch (error) {
      console.error('Error fetching cards:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (!confirm('Are you sure you want to delete this card?')) return;

    try {
      const response = await fetch(`/api/users/cards/${cardId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setCards(cards.filter((card) => card._id !== cardId));
        setSelectedCard(null);
        alert('✅ Card deleted successfully!');
      } else {
        alert('❌ Failed to delete card');
      }
    } catch (error) {
      console.error('Error deleting card:', error);
      alert('❌ Failed to delete card');
    }
  };

  return (
    <div className="space-y-4 xs:space-y-6 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center gap-3 xs:gap-4">
        <h3 className="text-lg xs:text-xl sm:text-2xl font-bold text-white">Payment Methods</h3>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsModalOpen(true)}
          className="px-4 xs:px-6 py-2.5 xs:py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg xs:rounded-xl hover:shadow-lg transition text-sm xs:text-base"
        >
          + Add Card
        </motion.button>
      </div>

      {/* Cards List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 xs:gap-6 sm:gap-6">
        <AnimatePresence>
          {loading && cards.length === 0 ? (
            <div className="col-span-full flex justify-center py-8 xs:py-12 sm:py-12">
              <div className="animate-spin text-gray-400 text-sm xs:text-base">⏳ Loading cards...</div>
            </div>
          ) : cards.length === 0 ? (
            <div className="col-span-full text-center py-8 xs:py-12 sm:py-12">
              <p className="text-gray-400 mb-3 xs:mb-4 text-sm xs:text-base">No payment cards saved yet</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsModalOpen(true)}
                className="px-4 xs:px-6 py-2.5 xs:py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg xs:rounded-xl hover:shadow-lg transition text-sm xs:text-base"
              >
                Add Your First Card
              </motion.button>
            </div>
          ) : (
            cards.map((card) => (
              <motion.div
                key={card._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="cursor-pointer flex flex-col"
                onClick={() => setSelectedCard(selectedCard?._id === card._id ? null : card)}
              >
                <div className="rounded-2xl xs:rounded-3xl hover:border-blue-500/50 hover:shadow-lg transition overflow-hidden bg-white/10 backdrop-blur-sm">
                  <PaymentCard
                    cardNumber={card.cardNumber}
                    cardName={card.cardName}
                    cvv={card.cvv}
                    expiryDate={card.expiryDate}
                    cardType={card.cardType || 'STANDARD'}
                    userName={userName}
                  />
                </div>

                {/* Delete button - shows on selection, directly below card */}
                <AnimatePresence>
                  {selectedCard?._id === card._id && (
                    <motion.button
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCard(card._id);
                      }}
                      className="w-full px-3 xs:px-4 py-2 xs:py-3 bg-gradient-to-br from-red-500/30 to-red-600/30 text-red-300 hover:text-red-200 font-bold transition rounded-b-2xl xs:rounded-b-3xl hover:from-red-500/40 hover:to-red-600/40 text-sm xs:text-base border border-red-400/30"
                    >
                      🗑️ Delete Card
                    </motion.button>
                  )}
                </AnimatePresence>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Add Card Modal */}
      <AddCardModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        userName={userName}
        onCardAdded={fetchCards}
      />
    </div>
  );
}
