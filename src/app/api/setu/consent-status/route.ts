import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

/**
 * Get Consent Status - GET /api/setu/consent-status?consentId=...
 * Checks if user has approved the consent
 */

export async function GET(req: NextRequest) {
  try {
    const consentId = req.nextUrl.searchParams.get('consentId');
    const clientId = process.env.SETU_CLIENT_ID;
    const secret = process.env.SETU_SECRET;
    const baseUrl = process.env.SETU_AA_BASE_URL || 'https://api-sandbox.setu.co';

    if (!consentId) {
      return NextResponse.json(
        { error: 'Missing consentId parameter' },
        { status: 400 }
      );
    }

    if (!clientId || !secret) {
      return NextResponse.json(
        { error: 'Setu credentials not configured' },
        { status: 400 }
      );
    }

    // Get token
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

    const token = tokenResponse.data.access_token;

    // Get consent status
    const statusResponse = await axios.get(
      `${baseUrl}/v1/consents/${consentId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return NextResponse.json({
      success: true,
      consentId: statusResponse.data.id,
      status: statusResponse.data.status,
      consentHandle: statusResponse.data.consentHandle,
      approvedAt: statusResponse.data.approvedAt,
    });
  } catch (error: any) {
    console.error('Setu consent status error:', error.response?.data || error.message);
    return NextResponse.json(
      { error: error.response?.data?.message || error.message },
      { status: error.response?.status || 500 }
    );
  }
}
