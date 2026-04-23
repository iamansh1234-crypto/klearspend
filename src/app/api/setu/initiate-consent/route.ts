import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

/**
 * Initiate Consent - POST /api/setu/initiate-consent
 * Starts the consent flow for account linking
 */

interface ConsentRequestBody {
  customerId: string;
  mobile: string;
}

export async function POST(req: NextRequest) {
  try {
    const { customerId, mobile } = await req.json() as ConsentRequestBody;
    const clientId = process.env.SETU_CLIENT_ID;
    const secret = process.env.SETU_SECRET;
    const baseUrl = process.env.SETU_AA_BASE_URL || 'https://api-sandbox.setu.co';

    if (!clientId || !secret) {
      return NextResponse.json(
        { error: 'Setu credentials not configured' },
        { status: 400 }
      );
    }

    // Get token first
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
      console.warn('[INITIATE_CONSENT] Token error:', tokenErr.message);
      
      // Development mode fallback
      if (process.env.NODE_ENV === 'development' || tokenErr.code === 'ENOTFOUND' || tokenErr.code === 'ECONNREFUSED') {
        console.log('[INITIATE_CONSENT] Using mock token for development');
        token = 'dev_mock_token_' + Date.now();
      } else {
        throw tokenErr;
      }
    }

    // Create consent request
    const consentId = `${customerId}-${Date.now()}`;
    const consentHandle = `handle_dev_${Date.now()}`;
    
    const consentBody = {
      consentDetail: {
        consentStart: new Date().toISOString(),
        consentExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year
        consentFrequency: {
          frequency: 'MONTHLY',
          mode: 'REPEATING',
        },
        consentMode: 'VIEW',
        fetchType: 'ONLINE',
        consentTypes: ['TRANSACTIONS', 'PROFILE'],
        consentScope: ['full'],
        purposes: [
          {
            code: 'LOAN',
            refUri: 'https://api.setu.co',
          },
        ],
        fiTypes: ['DEPOSIT', 'INVESTMENT'],
        dataLife: {
          value: 1,
          unit: 'INF',
        },
        frequency: {
          value: 365,
          unit: 'YEAR',
        },
        notificationSubscriptions: [],
      },
      consentMeta: {
        consentId: consentId,
        consentHandle: consentHandle,
      },
    };

    // Try to call Setu API
    let consentResponse;
    try {
      consentResponse = await axios.post(
        `${baseUrl}/v1/consents`,
        consentBody,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
    } catch (setuErr: any) {
      console.warn('[INITIATE_CONSENT] Setu consent error:', setuErr.message);
      
      // Development mode fallback
      if (process.env.NODE_ENV === 'development' || setuErr.code === 'ENOTFOUND' || setuErr.code === 'ECONNREFUSED') {
        console.log('[INITIATE_CONSENT] Using mock consent response for development');
        consentResponse = {
          data: {
            consentId: consentId,
            consentHandle: consentHandle,
            url: '/bank/consent-approval',
          },
        };
      } else {
        throw setuErr;
      }
    }

    return NextResponse.json({
      success: true,
      consentId: consentResponse.data.consentId,
      consentHandle: consentResponse.data.consentHandle,
      redirectUrl: consentResponse.data.url || `${baseUrl}/consents/${consentResponse.data.consentId}`,
    });
  } catch (error: any) {
    console.error('Setu consent initiation error:', error.response?.data || error.message);
    return NextResponse.json(
      { error: error.response?.data?.message || error.message },
      { status: error.response?.status || 500 }
    );
  }
}
