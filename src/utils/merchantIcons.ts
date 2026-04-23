// Merchant icon mapping - maps merchant names to emoji or SVG classes
export const merchantIcons: Record<string, string> = {
  // Food & Dining
  'Starbucks': '☕',
  'McDonald\'s': '🍔',
  'Swiggy': '🍜',
  'Zomato': '🍽️',
  'Domino\'s': '🍕',
  'KFC': '🍗',
  'Subway': '🥪',
  'Cafe Coffee Day': '☕',
  'Panera': '🥐',
  
  // Transport
  'Uber': '🚗',
  'Ola': '🚘',
  'Metro': '🚇',
  'Train': '🚆',
  'Flight': '✈️',
  'Bus': '🚌',
  'Taxi': '🚕',
  'Petrol Pump': '⛽',
  'EV Charging': '🔌',
  
  // Shopping
  'Amazon': '📦',
  'Flipkart': '🛍️',
  'Myntra': '👗',
  'H&M': '👕',
  'Zudio': '👔',
  'Decathlon': '⚽',
  'Nike Store': '👟',
  'Shoe Bazaar': '👞',
  'Pharmacy': '💊',
  'DMart': '🏪',
  
  // Entertainment
  'Netflix': '🎬',
  'Spotify': '🎵',
  'YouTube Premium': '▶️',
  'Prime Video': '📺',
  'Disney+': '🎪',
  'Gaming': '🎮',
  'Movie Theater': '🎭',
  'Concert': '🎸',
  
  // Utilities & Bills
  'Electricity': '⚡',
  'Water': '💧',
  'Internet': '📶',
  'Mobile Bill': '📱',
  'Insurance': '🛡️',
  'Gas Bill': '🔥',
  'Wifi': '📡',
  
  // Health & Fitness
  'Gym': '💪',
  'Hospital': '🏥',
  'Doctor': '⚕️',
  'Clinic': '🏨',
  'Yoga': '🧘',
  'Swimming': '🏊',
  'Medicine': '💊',
  'Fitness App': '📊',
  
  // Education
  'School': '🎓',
  'University': '📚',
  'Udemy': '💻',
  'Coursera': '📖',
  'Books': '📕',
  'Tuition': '👨‍🏫',
  
  // Investment
  'Stock Market': '📈',
  'Mutual Fund': '💰',
  'Gold': '🏆',
  'Crypto': '₿',
  'Bank Deposit': '🏦',
  'FD': '💳',
  
  // Rent & Bills
  'Rent': '🏠',
  'Lease': '🚪',
  'Landlord': '🏘️',
  'Property Tax': '📋',
  
  // General
  'Cash Withdrawal': '💵',
  'Transfer': '💸',
  'Other': '📌',
};

// Category background colors (Tailwind)
export const categoryColors: Record<string, string> = {
  'Food': 'bg-orange-100 text-orange-700',
  'Transport': 'bg-blue-100 text-blue-700',
  'Shopping': 'bg-pink-100 text-pink-700',
  'Entertainment': 'bg-purple-100 text-purple-700',
  'Utilities': 'bg-yellow-100 text-yellow-700',
  'Health': 'bg-red-100 text-red-700',
  'Education': 'bg-green-100 text-green-700',
  'Invest': 'bg-emerald-100 text-emerald-700',
  'Rent': 'bg-indigo-100 text-indigo-700',
  'Other': 'bg-gray-100 text-gray-700',
};

// Payment mode icons
export const modeIcons: Record<string, string> = {
  'Cash': '💵',
  'Card': '💳',
  'UPI': '📱',
  'Bank Transfer': '🏦',
  'Wallet': '👛',
};

export function getMerchantIcon(merchant?: string): string {
  if (!merchant) return '📌';
  return merchantIcons[merchant] || '🏪';
}

export function getCategoryColor(category: string): string {
  return categoryColors[category] || categoryColors['Other'];
}

export function getModeIcon(mode: string): string {
  return modeIcons[mode] || '💳';
}
