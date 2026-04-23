import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

/**
 * Link Accounts - POST /api/setu/link-accounts
 * After consent approval, fetch linked accounts
 */

interface LinkAccountsBody {
  consentId: string;
  consentHandle: string;
  customerId: string;
}

export async function POST(req: NextRequest) {
  try {
    const { consentId, consentHandle, customerId } = await req.json() as LinkAccountsBody;
    const clientId = process.env.SETU_CLIENT_ID;
    const secret = process.env.SETU_SECRET;
    const baseUrl = process.env.SETU_AA_BASE_URL || 'https://api-sandbox.setu.co';

    if (!clientId || !secret) {
      return NextResponse.json(
        { error: 'Setu credentials not configured' },
        { status: 400 }
      );
    }

    // Get token
    let token;
    try {
      const tokenResponse = await axios.post(
        `${baseUrl}/v1/users/login`,
        {
          clientID: clientId,
          grant_type: 'client_credentials',
          secret: secret,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'client': 'bridge',
          },
        }
      );
      token = tokenResponse.data.access_token;
    } catch (tokenErr: any) {
      console.warn('[LINK_ACCOUNTS] Token error:', tokenErr.message);
      
      // Development fallback
      if (process.env.NODE_ENV === 'development' || tokenErr.code === 'ENOTFOUND' || tokenErr.code === 'ECONNREFUSED') {
        console.log('[LINK_ACCOUNTS] Using mock token for development');
        token = 'dev_mock_token_' + Date.now();
      } else {
        throw tokenErr;
      }
    }

    // Fetch linked accounts for the consent handle
    let accountsResponse;
    try {
      accountsResponse = await axios.get(
        `${baseUrl}/v1/consents/${consentId}/fiAccounts`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
    } catch (accountsErr: any) {
      console.warn('[LINK_ACCOUNTS] Accounts fetch error:', accountsErr.message);
      
      // Development fallback - mock account data
      if (process.env.NODE_ENV === 'development' || accountsErr.code === 'ENOTFOUND' || accountsErr.code === 'ECONNREFUSED') {
        console.log('[LINK_ACCOUNTS] Using mock accounts for development');
        accountsResponse = {
          data: {
            fiAccounts: [
              {
                linkRefNumber: `acc_dev_${Date.now()}`,
                fiId: 'HDFC0000001',
                maskedAccNumber: '****1234',
                type: 'SAVINGS',
                subtype: 'eAccount',
              },
            ],
          },
        };
      } else {
        throw accountsErr;
      }
    }

    const accounts = (accountsResponse?.data?.fiAccounts || accountsResponse?.data?.accounts || []);

    return NextResponse.json({
      success: true,
      consentId,
      consentHandle,
      customerId,
      accounts: accounts.map((acc: any) => ({
        accountId: acc.linkRefNumber,
        fiId: acc.fiId,
        accountNumber: acc.maskedAccNumber || acc.accountNumber,
        accountType: acc.type || 'SAVINGS',
        accountSubType: acc.subtype,
        linkedAt: new Date().toISOString(),
      })),
      linkedAccountsCount: accounts.length,
    });
  } catch (error: any) {
    console.error('Setu link accounts error:', error.response?.data || error.message);
    return NextResponse.json(
      { error: error.response?.data?.message || error.message },
      { status: error.response?.status || 500 }
    );
  }
}
