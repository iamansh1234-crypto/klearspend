'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface KashAIProps {
  insight?: string;
  isLoading?: boolean;
  onGenerate?: () => Promise<void>;
}

export default function KashAI({ insight, isLoading = false, onGenerate }: KashAIProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [displayInsight, setDisplayInsight] = useState(insight);
  const [messages, setMessages] = useState<Array<{role: 'user'|'assistant'|'system', text: string}>>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  async function handleSend() {
    if (!input.trim()) return;
    setLastError(null);
    const messageText = input.trim();
    // client-side quick filter: require a finance keyword
    const financeKeywords = ['spend', 'spending', 'expense', 'expenses', 'budget', 'income', 'salary', 'bill', 'rent', 'grocer', 'grocery', 'food', 'saving', 'savings', 'invest', 'investment', 'loan', 'debt', 'transaction', 'cash'];
    const lower = messageText.toLowerCase();
    const hasFinance = financeKeywords.some(k => lower.includes(k));

    if (!hasFinance) {
      setLastError('Please ask only finance-related questions (spending, budgeting, transactions, savings).');
      return;
    }

    setSending(true);
    setMessages(prev => [...prev, { role: 'user', text: messageText }]);
    setInput('');

    try {
      const resp = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: messageText }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        setLastError(data?.error || 'Failed to get response');
        setMessages(prev => [...prev, { role: 'assistant', text: data?.error || 'No response' }]);
      } else {
        if (data.allowed === false) {
          setLastError(data?.reason || 'This question is outside supported topics.');
          setMessages(prev => [...prev, { role: 'assistant', text: data?.reason || 'This question is outside supported topics.' }]);
        } else {
          setMessages(prev => [...prev, { role: 'assistant', text: data.reply }]);
        }
      }
    } catch (err) {
      console.error(err);
      setLastError('Network error sending message');
      setMessages(prev => [...prev, { role: 'assistant', text: 'Network error' }]);
    } finally {
      setSending(false);
    }
  }

  useEffect(() => {
    setDisplayInsight(insight);
  }, [insight]);

  const defaultInsights = [
    'Your coffee habits are consistent this month. Nice!',
    "You're managing your spending well. Keep it up!",
    'Your spending pattern shows discipline. Awesome!',
    'Weekend spending is higher than usual. Plan ahead!',
    'Transportation costs seem stable. Good budgeting!',
  ];

  return (
    <div className="fixed bottom-4 xs:bottom-6 right-4 xs:right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="absolute bottom-20 right-0 w-64 xs:w-72 sm:w-80 bg-gradient-to-br from-purple-500/20 to-blue-500/20 backdrop-blur-md rounded-xl xs:rounded-2xl p-4 xs:p-6 shadow-2xl border border-purple-400/30 mb-4"
          >
            {/* Header */}
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl xs:text-2xl">✨</span>
              <h3 className="font-bold text-white text-sm xs:text-base">Kash AI Insight</h3>
            </div>

            {/* Content */}
            <div className="space-y-3 mb-4">
              <div className="space-y-2 max-h-40 overflow-auto pr-2">
                {messages.length === 0 ? (
                  <div className="text-xs xs:text-sm text-gray-400">Say something about your spending — e.g., "I spent more on groceries this month"</div>
                ) : (
                  messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`px-3 py-2 rounded-lg max-w-[80%] text-sm ${m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white/10 text-gray-200'}`}>
                        <div className="text-xs xs:text-sm">{m.text}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-3">
                <div className="h-2 xs:h-3 bg-gray-600/50 rounded animate-pulse"></div>
                <div className="h-2 xs:h-3 bg-gray-600/50 rounded animate-pulse w-5/6"></div>
              </div>
            ) : (
              <div className="mb-4">
                <p className="text-xs xs:text-sm text-gray-300 leading-relaxed mb-3">
                  {displayInsight || defaultInsights[Math.floor(Math.random() * defaultInsights.length)]}
                </p>
                <div className="flex gap-2 flex-col xs:flex-row">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about a transaction or budgeting (finance-only)"
                    className="flex-1 px-2 xs:px-3 py-1.5 xs:py-2 rounded-lg bg-white/10 border border-white/20 text-xs xs:text-sm text-white placeholder-gray-400 focus:outline-none focus:border-white/40 transition"
                    onKeyDown={async (e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        await handleSend();
                      }
                    }}
                  />
                  <button
                    onClick={async () => await handleSend()}
                    disabled={sending || input.trim() === ''}
                    className="px-2 xs:px-3 py-1.5 xs:py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50 text-xs xs:text-sm font-medium hover:bg-blue-700 transition"
                  >
                    {sending ? '⏳' : 'Send'}
                  </button>
                </div>

                {lastError && <p className="text-xs text-red-400 mt-2">{lastError}</p>}
              </div>
            )}

            {/* Action Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onGenerate}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs xs:text-sm font-semibold py-2 rounded-lg hover:from-blue-600 hover:to-purple-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Generating...' : 'Generate New Insight'}
            </motion.button>

            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-2 xs:top-3 right-2 xs:right-3 text-gray-400 hover:text-gray-300 text-lg"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 xs:w-16 h-12 xs:h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-xl transition flex items-center justify-center text-lg xs:text-2xl font-bold"
      >
        {isOpen ? '×' : '💬'}
      </motion.button>
    </div>
  );
}
