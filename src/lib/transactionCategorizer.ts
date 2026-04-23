/**
 * Transaction Categorizer
 * Auto-categorizes transactions based on merchant name and narration
 */

export type TransactionCategory =
  | 'Food'
  | 'Transport'
  | 'Shopping'
  | 'Entertainment'
  | 'Utilities'
  | 'Health'
  | 'Education'
  | 'Invest'
  | 'Rent'
  | 'Other';

export interface CategoryRule {
  keywords: string[];
  category: TransactionCategory;
  confidence: number; // 0-100
}

// Comprehensive categorization rules
const CATEGORIZATION_RULES: CategoryRule[] = [
  // Food & Dining
  {
    keywords: ['zomato', 'swiggy', 'uber eats', 'dominos', 'mcdonalds', 'kfc', 'pizza', 'burger', 'cafe', 'restaurant', 'bar', 'pub', 'bakery', 'coffee', 'diner'],
    category: 'Food',
    confidence: 95,
  },
  {
    keywords: ['grocery', 'supermarket', 'blinkit', 'zepto', 'instamart', 'big basket', 'flipkart grocery', 'amazon fresh', 'whole foods', 'walmart'],
    category: 'Food',
    confidence: 85,
  },

  // Transport
  {
    keywords: ['uber', 'ola', 'rapido', 'auto', 'taxi', 'cab', 'bus', 'petrol', 'gas', 'fuel', 'parking', 'toll', 'ipl', 'bike', 'scooter', 'vehicle'],
    category: 'Transport',
    confidence: 90,
  },
  {
    keywords: ['railway', 'irctc', 'flight', 'booking', 'makemytrip', 'goibibo', 'airlines', 'airport'],
    category: 'Transport',
    confidence: 85,
  },

  // Shopping
  {
    keywords: ['amazon', 'flipkart', 'myntra', 'ajio', 'nykaa', 'meesho', 'ebay', 'shop', 'mall', 'store', 'retail'],
    category: 'Shopping',
    confidence: 90,
  },
  {
    keywords: ['clothing', 'apparel', 'dress', 'shoe', 'fashion', 'fabric', 'tailor', 'nike', 'adidas', 'puma', 'gucci', 'zara', 'h&m'],
    category: 'Shopping',
    confidence: 85,
  },

  // Entertainment
  {
    keywords: ['netflix', 'prime video', 'disney', 'hotstar', 'zee5', 'youtube', 'spotify', 'music', 'movie', 'cinema', 'theatre', 'concert', 'gaming', 'steam', 'playstation', 'nintendo', 'xbox'],
    category: 'Entertainment',
    confidence: 92,
  },
  {
    keywords: ['game', 'casino', 'lottery', 'bet', 'sports'],
    category: 'Entertainment',
    confidence: 80,
  },

  // Utilities & Bills
  {
    keywords: ['electricity', 'water', 'gas', 'airtel', 'vodafone', 'jio', 'wifi', 'internet', 'broadband', 'phonepe', 'gpay', 'paytm', 'utility', 'bill', 'payment'],
    category: 'Utilities',
    confidence: 90,
  },

  // Health & Medical
  {
    keywords: ['hospital', 'doctor', 'pharmacy', 'medical', 'health', 'clinic', 'medicine', 'ayurveda', 'dental', 'dentist', 'physio', 'gym', 'fitness', 'health care', 'practo', 'apollo', 'fortis'],
    category: 'Health',
    confidence: 90,
  },

  // Education
  {
    keywords: ['school', 'college', 'university', 'course', 'class', 'tuition', 'coaching', 'exam', 'book', 'education', 'learning', 'udemy', 'coursera', 'byju', 'unacademy'],
    category: 'Education',
    confidence: 90,
  },

  // Investment & Financial
  {
    keywords: ['broker', 'demat', 'trading', 'stock', 'mutual fund', 'investment', 'share', 'crypto', 'bitcoin', 'insurance', 'policy', 'loan', 'emi'],
    category: 'Invest',
    confidence: 85,
  },

  // Rent & Housing
  {
    keywords: ['rent', 'landlord', 'housing', 'property', 'lease', 'accommodation', 'apartment', 'room'],
    category: 'Rent',
    confidence: 90,
  },
];

export class TransactionCategorizer {
  /**
   * Categorize a transaction based on merchant name and narration
   */
  static categorizeTransaction(
    merchant: string = '',
    narration: string = '',
    amount?: number
  ): {
    category: TransactionCategory;
    confidence: number;
  } {
    const text = `${merchant} ${narration}`.toLowerCase();

    let bestMatch: {
      category: TransactionCategory;
      confidence: number;
    } = {
      category: 'Other',
      confidence: 0,
    };

    // Find matching rule with highest confidence
    for (const rule of CATEGORIZATION_RULES) {
      for (const keyword of rule.keywords) {
        if (text.includes(keyword.toLowerCase())) {
          if (rule.confidence > bestMatch.confidence) {
            bestMatch = {
              category: rule.category,
              confidence: rule.confidence,
            };
          }
          break; // Move to next rule after first keyword match
        }
      }
    }

    // Special handling for low-confidence matches
    if (bestMatch.confidence < 60) {
      bestMatch.category = 'Other';
      bestMatch.confidence = Math.max(bestMatch.confidence, 30);
    }

    return bestMatch;
  }

  /**
   * Get emoji for category
   */
  static getCategoryEmoji(category: TransactionCategory): string {
    const emojiMap: Record<TransactionCategory, string> = {
      Food: '🍔',
      Transport: '🚗',
      Shopping: '🛍️',
      Entertainment: '🎬',
      Utilities: '💡',
      Health: '🏥',
      Education: '📚',
      Invest: '📈',
      Rent: '🏠',
      Other: '📌',
    };
    return emojiMap[category] || '📌';
  }

  /**
   * Get color for category (Tailwind)
   */
  static getCategoryColor(category: TransactionCategory): string {
    const colorMap: Record<TransactionCategory, string> = {
      Food: 'bg-orange-100 text-orange-700',
      Transport: 'bg-blue-100 text-blue-700',
      Shopping: 'bg-pink-100 text-pink-700',
      Entertainment: 'bg-purple-100 text-purple-700',
      Utilities: 'bg-yellow-100 text-yellow-700',
      Health: 'bg-red-100 text-red-700',
      Education: 'bg-green-100 text-green-700',
      Invest: 'bg-emerald-100 text-emerald-700',
      Rent: 'bg-amber-100 text-amber-700',
      Other: 'bg-gray-100 text-gray-700',
    };
    return colorMap[category] || 'bg-gray-100 text-gray-700';
  }

  /**
   * Detect if transaction is recurring
   */
  static detectRecurring(
    merchant: string,
    amount: number,
    previousTransactions?: Array<{ merchant: string; amount: number; date: Date }>
  ): {
    isRecurring: boolean;
    pattern?: string;
    frequency?: string;
  } {
    const recurringKeywords = ['subscription', 'monthly', 'premium', 'membership', 'bill', 'plan', 'auto', 'recurring', 'renewal'];

    const merchantLower = merchant.toLowerCase();
    const hasRecurringKeyword = recurringKeywords.some(k => merchantLower.includes(k));

    if (!hasRecurringKeyword || !previousTransactions || previousTransactions.length < 2) {
      return { isRecurring: false };
    }

    // Check for pattern
    const similarTransactions = previousTransactions.filter(
      t => t.merchant === merchant && Math.abs(t.amount - amount) < 100
    );

    if (similarTransactions.length >= 2) {
      // Calculate frequency
      const dates = similarTransactions.map(t => t.date.getTime()).sort((a, b) => b - a);
      const intervals = [];

      for (let i = 0; i < dates.length - 1; i++) {
        intervals.push((dates[i] - dates[i + 1]) / (1000 * 60 * 60 * 24)); // days
      }

      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;

      // Determine frequency
      let pattern = 'IRREGULAR';
      let frequency = '';

      if (avgInterval < 8) {
        pattern = 'WEEKLY';
        frequency = 'weekly';
      } else if (avgInterval < 35) {
        pattern = 'MONTHLY';
        frequency = 'monthly';
      } else if (avgInterval < 100) {
        pattern = 'QUARTERLY';
        frequency = 'quarterly';
      } else {
        pattern = 'YEARLY';
        frequency = 'yearly';
      }

      return {
        isRecurring: true,
        pattern,
        frequency,
      };
    }

    return {
      isRecurring: hasRecurringKeyword,
    };
  }

  /**
   * Detect unusual spending
   */
  static detectUnusualSpending(
    amount: number,
    category: TransactionCategory,
    historicalData?: {
      averageSpend: number;
      standardDeviation: number;
      categoryAverage: number;
    }
  ): {
    isUnusual: boolean;
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    reason?: string;
  } {
    if (!historicalData) {
      return { isUnusual: false, severity: 'LOW' };
    }

    const { averageSpend, standardDeviation, categoryAverage } = historicalData;

    // Check if amount is beyond 2 standard deviations
    const threshold = averageSpend + 2 * standardDeviation;

    if (amount > threshold) {
      let severity: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
      if (amount > threshold * 1.5) severity = 'HIGH';
      else if (amount > threshold * 1.2) severity = 'MEDIUM';

      return {
        isUnusual: true,
        severity,
        reason: `Amount is ₹${amount} vs average ₹${Math.round(categoryAverage)}`,
      };
    }

    return { isUnusual: false, severity: 'LOW' };
  }
}
