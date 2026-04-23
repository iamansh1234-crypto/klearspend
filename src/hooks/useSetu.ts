import { useState, useCallback } from 'react';

export interface LinkedAccount {
  accountId: string;
  fiId: string;
  accountNumber: string;
  accountType: string;
  accountSubType?: string;
  linkedAt: string;
}

export interface SetuTransaction {
  id: string;
  date: string;
  amount: number;
  type: string;
  mode: string;
  description: string;
  reference: string;
  balance: number;
  status: string;
}

export interface UseSetuResult {
  loading: boolean;
  error: string | null;
  initiateConsent: (customerId: string, mobile: string) => Promise<any>;
  checkConsentStatus: (consentId: string) => Promise<any>;
  linkAccounts: (consentId: string, consentHandle: string, customerId: string) => Promise<LinkedAccount[]>;
  fetchTransactions: (accountId: string, from?: string, to?: string) => Promise<SetuTransaction[]>;
  clearError: () => void;
}

export function useSetu(): UseSetuResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const initiateConsent = useCallback(async (customerId: string, mobile: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/setu/initiate-consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerId, mobile }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      return await response.json();
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to initiate consent';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const checkConsentStatus = useCallback(async (consentId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/setu/consent-status?consentId=${consentId}`);

      if (!response.ok) {
        throw new Error(await response.text());
      }

      return await response.json();
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to check consent status';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const linkAccounts = useCallback(async (consentId: string, consentHandle: string, customerId: string): Promise<LinkedAccount[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/setu/link-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consentId, consentHandle, customerId }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = await response.json();
      return data.accounts;
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to link accounts';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTransactions = useCallback(async (accountId: string, from?: string, to?: string): Promise<SetuTransaction[]> => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ accountId });
      if (from) params.append('from', from);
      if (to) params.append('to', to);

      const response = await fetch(`/api/setu/transactions?${params.toString()}`);

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const data = await response.json();
      return data.transactions;
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to fetch transactions';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    initiateConsent,
    checkConsentStatus,
    linkAccounts,
    fetchTransactions,
    clearError,
  };
}
