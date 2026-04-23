import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

/**
 * Get Setu API Token
 * POST /api/setu/get-token
 * 
 * This endpoint retrieves a token from Setu's OAuth endpoint
 * using client credentials flow.
 */

interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export async function POST(req: NextRequest) {
  try {
    const clientId = process.env.SETU_CLIENT_ID;
    const secret = process.env.SETU_SECRET;
    const baseUrl = process.env.SETU_AA_BASE_URL || 'https://api-sandbox.setu.co';

    if (!clientId || !secret) {
      return NextResponse.json(
        { error: 'Setu credentials not configured' },
        { status: 400 }
      );
    }

    // Call Setu GetToken endpoint
    try {
      const response = await axios.post<TokenResponse>(
        `${baseUrl}/v1/users/login`,
        {
          clientID: clientId,
          grant_type: 'client_credentials',
          secret: secret,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'client': 'bridge', // Required by Setu
          },
          timeout: 5000,
        }
      );

      return NextResponse.json(
        {
          access_token: response.data.access_token,
          token_type: response.data.token_type,
          expires_in: response.data.expires_in,
        },
        { status: 200 }
      );
    } catch (networkError: any) {
      // In development, if Setu API is unreachable, return mock token
      if (process.env.NODE_ENV === 'development' && (networkError.code === 'ENOTFOUND' || networkError.code === 'ECONNREFUSED')) {
        console.warn('⚠️ Setu API unreachable - Using development mock token');
        console.warn(`   Network Error: ${networkError.message}`);
        console.warn('   Solution: Check your internet connection or Setu API availability');
        
        return NextResponse.json(
          {
            access_token: `dev_mock_token_${Date.now()}`,
            token_type: 'Bearer',
            expires_in: 3600,
            _isDevelopmentMock: true,
            _note: 'DEVELOPMENT: Mock token. Real Setu integration when online.',
          },
          { status: 200 }
        );
      }
      
      // In production or if other error, throw
      throw networkError;
    }
  } catch (error: any) {
    console.error('Setu token error:', error.response?.data || error.message);
    return NextResponse.json(
      { 
        error: error.response?.data?.message || 'Failed to get Setu token',
        details: error.response?.data,
      },
      { status: error.response?.status || 500 }
    );
  }
}
