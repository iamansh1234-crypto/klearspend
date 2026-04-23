export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface Transaction {
  _id: string;
  userId: string;
  title: string;
  amount: number;
  category: 'Food' | 'Transport' | 'Shopping' | 'Entertainment' | 'Utilities' | 'Health' | 'Education' | 'Other' | 'Invest' | 'Rent';
  merchant?: string;
  mode: 'Cash' | 'Card' | 'UPI' | 'Bank Transfer' | 'Wallet';
  isManual: boolean;
  date: string;
  createdAt: string;
}

export interface DashboardStats {
  totalSpend: number;
  categoryBreakdown: Record<string, number>;
  dailyAverage: number;
  monthChange: number;
  recentTransactions: Transaction[];
}

export interface FinancialPersona {
  score: number;
  healthStatus: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  spendingPattern: string;
}
