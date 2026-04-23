/**
 * Setu Account Aggregator API Client
 * Handles all communication with Setu AA APIs
 */

import axios, { AxiosInstance } from 'axios';

export interface SetuConfig {
  baseUrl: string;
  clientId: string;
  secret: string;
  jwtSecret: string;
}

export interface SetuCustomer {
  id: string;
  identifier: string; // email or phone
}

export interface SetuConsentRequest {
  consentDetail: {
    consentStart: string;
    consentExpiry: string;
    consentFrequency: {
      frequency: 'DAILY' | 'MONTHLY';
      mode: 'REPEATING' | 'ONETIME';
    };
    consentMode: 'VIEW' | 'STORE' | 'QUERY' | 'STREAM';
    fetchType: 'ONLINE' | 'OFFLINE';
    consentTypes: string[]; // ['TRANSACTIONS', 'PROFILE']
    consentScope: string[];
    purposes: Array<{
      code: string;
      refUri: string;
    }>;
    fiTypes: string[]; // ['DEPOSIT', 'INVESTMENT']
    dataLife: {
      value: number;
      unit: 'MONTH' | 'YEAR' | 'INF';
    };
    frequency: {
      value: number;
      unit: 'MONTH' | 'YEAR';
    };
    notificationSubscriptions: string[];
  };
  consentMeta: {
    consentId: string;
    consentHandle: string;
  };
}

export interface SetuAccount {
  linkedAccId: string;
  fiId: string;
  linkRefNumber: string;
  maskedAccNumber: string;
  type: string;
  subtype?: string;
}

export class SetuAAClient {
  private client: AxiosInstance;
  private config: SetuConfig;
  private accessToken: string | null = null;
  private tokenExpiry: number | null = null;

  constructor(config: SetuConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: config.baseUrl,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Get a valid access token from our API endpoint
   */
  private async getAccessToken(): Promise<string> {
    // Check if we have a valid cached token
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const response = await axios.post('/api/setu/get-token');
      
      this.accessToken = response.data.access_token;
      // Set expiry with 5-minute buffer
      this.tokenExpiry = Date.now() + (response.data.expires_in - 300) * 1000;
      
      return this.accessToken;
    } catch (error: any) {
      throw new Error(`Failed to get Setu token: ${error.response?.data?.error || error.message}`);
    }
  }

  /**
   * Make an authenticated request to Setu API
   */
  private async authenticatedRequest<T>(
    method: 'get' | 'post' | 'put' | 'delete',
    url: string,
    data?: any
  ): Promise<T> {
    const token = await this.getAccessToken();
    
    const config = {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    };

    return this.client[method](url, data, config);
  }

  /**
   * Create a customer in Setu system
   */
  async createCustomer(
    identifier: string
  ): Promise<{
    customerId: string;
  }> {
    try {
      const response = await this.authenticatedRequest('post', '/customers', {
        identifier,
      });

      return {
        customerId: response.data.id,
      };
    } catch (error: any) {
      throw new Error(`Failed to create customer: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Initiate consent request
   */
  async initiateConsent(
    customerId: string,
    requestBody: SetuConsentRequest
  ): Promise<{
    consentId: string;
    consentHandle: string;
    redirectUrl: string;
  }> {
    try {
      const response = await this.authenticatedRequest('post', `/consents`, {
        customerId,
        ...requestBody,
      });

      return {
        consentId: response.data.consentId,
        consentHandle: response.data.consentHandle,
        redirectUrl: response.data.redirectUrl || `${this.config.baseUrl}/consent/${response.data.consentHandle}`,
      };
    } catch (error: any) {
      throw new Error(`Failed to initiate consent: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Get consent status
   */
  async getConsentStatus(consentHandle: string): Promise<{
    status: string;
    linkedAccounts: SetuAccount[];
  }> {
    try {
      const response = await this.authenticatedRequest('get', `/consents/${consentHandle}`);

      return {
        status: response.data.status,
        linkedAccounts: response.data.linkedAccounts || [],
      };
    } catch (error: any) {
      throw new Error(`Failed to get consent status: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Fetch account data
   */
  async fetchAccountData(
    consentHandle: string,
    accountId: string,
    dataType: 'profile' | 'transactions'
  ): Promise<any> {
    try {
      const token = await this.getAccessToken();
      const response = await this.client.get(
        `/accounts/${accountId}/${dataType}`,
        {
          params: {
            consentHandle,
          },
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error: any) {
      throw new Error(
        `Failed to fetch ${dataType} data: ${error.response?.data?.message || error.message}`
      );
    }
  }

  /**
   * Fetch profile information
   */
  async fetchProfile(
    consentHandle: string,
    accountId: string
  ): Promise<{
    name: string;
    accountNumber: string;
    accountType: string;
    ifsc: string;
    phone: string;
  }> {
    try {
      const token = await this.getAccessToken();
      const response = await this.client.get(
        `/accounts/${accountId}/profile`,
        {
          params: {
            consentHandle,
          },
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      const profile = response.data.profile?.[0] || {};

      return {
        name: profile.name || '',
        accountNumber: profile.accountNumber || '',
        accountType: profile.type || '',
        ifsc: profile.ifsc || '',
        phone: profile.phone || '',
      };
    } catch (error: any) {
      throw new Error(`Failed to fetch profile: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Fetch transactions
   */
  async fetchTransactions(
    consentHandle: string,
    accountId: string,
    startDate?: string,
    endDate?: string
  ): Promise<
    Array<{
      id: string;
      amount: number;
      type: string;
      date: string;
      narration: string;
      refNumber: string;
      mode: string;
    }>
  > {
    try {
      const token = await this.getAccessToken();
      const response = await this.client.get(
        `/accounts/${accountId}/transactions`,
        {
          params: {
            consentHandle,
            ...(startDate && { from: startDate }),
            ...(endDate && { to: endDate }),
          },
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      return response.data.transactions || [];
    } catch (error: any) {
      throw new Error(`Failed to fetch transactions: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Revoke consent
   */
  async revokeConsent(consentHandle: string): Promise<{ success: boolean }> {
    try {
      await this.authenticatedRequest('post', `/consents/${consentHandle}/revoke`);
      return { success: true };
    } catch (error: any) {
      throw new Error(`Failed to revoke consent: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Get all linked accounts for a consent
   */
  async getLinkedAccounts(consentHandle: string): Promise<SetuAccount[]> {
    try {
      const response = await this.authenticatedRequest('get', `/consents/${consentHandle}/accounts`);
      return response.data.accounts || [];
    } catch (error: any) {
      throw new Error(
        `Failed to fetch linked accounts: ${error.response?.data?.message || error.message}`
      );
    }
  }
}

/**
 * Create and return Setu client instance
 */
export function getSetuClient(): SetuAAClient {
  const config: SetuConfig = {
    baseUrl: process.env.SETU_AA_BASE_URL || 'https://api-sandbox.setu.co',
    clientId: process.env.SETU_CLIENT_ID || '',
    secret: process.env.SETU_SECRET || '',
    jwtSecret: process.env.SETU_JWT_SECRET || '',
  };

  if (!config.clientId || !config.secret) {
    throw new Error('Setu credentials not configured in environment');
  }

  return new SetuAAClient(config);
}
