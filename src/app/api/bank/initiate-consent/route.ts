import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import BankConsent from '@/models/BankConsent';
import { getSetuClient, SetuConsentRequest } from '@/lib/setuClient';

/**
 * POST /api/bank/initiate-consent
 * Creates a consent request and returns approval URL
 */
export async function POST(req: NextRequest) {
  try {
    const { mobileNumber } = await req.json();

    if (!mobileNumber) {
      return NextResponse.json(
        { error: 'Mobile number is required' },
        { status: 400 }
      );
    }

    // Try to get session, but allow anonymous consent initiation in development
    const session = await getServerSession();

    if (!session?.user?.email && process.env.NODE_ENV !== 'development') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    let user = null;
    let customerId = null;

    // If session exists, fetch/create user
    if (session?.user?.email) {
      await connectDB();
      user = await User.findOne({ email: session.user.email });
      
      if (!user) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        );
      }

      const setuClient = getSetuClient();
      customerId = (user as any).setuCustomerId;

      // Create customer if doesn't exist
      if (!customerId) {
        try {
          const response = await setuClient.createCustomer(user.email);
          customerId = response.customerId;
          (user as any).setuCustomerId = customerId;
          await user.save();
        } catch (setuErr: any) {
          console.warn('[INITIATE_CONSENT] Setu customer creation failed:', setuErr.message);
          if (process.env.NODE_ENV !== 'development') throw setuErr;
          // In dev mode, use mock customer ID
          customerId = `cust_dev_${Date.now()}`;
        }
      }
    } else {
      // Development mode - anonymous consent
      customerId = `cust_anon_${Date.now()}`;
    }

    // Generate consent expiry (1 year from now)
    const consentExpiry = new Date();
    consentExpiry.setFullYear(consentExpiry.getFullYear() + 1);

    // Generate consent start (90 days ago)
    const consentStart = new Date();
    consentStart.setDate(consentStart.getDate() - 90);

    // Build consent request
    const consentRequest: SetuConsentRequest = {
      consentDetail: {
        consentStart: consentStart.toISOString().split('T')[0],
        consentExpiry: consentExpiry.toISOString().split('T')[0],
        consentFrequency: {
          frequency: 'DAILY',
          mode: 'REPEATING',
        },
        consentMode: 'VIEW',
        fetchType: 'ONLINE',
        consentTypes: ['TRANSACTIONS', 'PROFILE'],
        consentScope: ['accounts', 'transactions', 'profile'],
        purposes: [
          {
            code: 101,
            refUri: 'https://www.setu.co/api/docs',
          },
        ],
        fiTypes: ['DEPOSIT'],
        dataLife: {
          value: 1,
          unit: 'INF',
        },
        frequency: {
          value: 1,
          unit: 'MONTH',
        },
        notificationSubscriptions: [],
      },
      consentMeta: {
        consentId: '',
        consentHandle: '',
      },
    };

    // Initiate consent
    const setuClient = getSetuClient();
    let consentResponse;
    
    try {
      consentResponse = await setuClient.initiateConsent(customerId, consentRequest);
    } catch (setuError: any) {
      // Development fallback - mock response when Setu unreachable
      console.warn('[INITIATE_CONSENT] Setu unreachable, using mock response:', setuError.message);
      
      if (process.env.NODE_ENV === 'development' || setuError.code === 'ENOTFOUND' || setuError.code === 'ECONNREFUSED') {
        consentResponse = {
          consentId: `consent_dev_${Date.now()}`,
          consentHandle: `handle_dev_${Date.now()}`,
          redirectUrl: '/bank/consent-approval', // Mock consent approval redirect
        };
        console.log('[INITIATE_CONSENT] Using development mock response');
      } else {
        throw setuError;
      }
    }

    // Store consent in database if user exists
    if (user) {
      const bankConsent = new BankConsent({
        userId: user._id,
        setuConsentId: consentResponse.consentId,
        setuConsentHandle: consentResponse.consentHandle,
        status: 'PENDING',
        mobileNumber,
        customerIdentifier: user.email,
        approvalUrl: consentResponse.redirectUrl,
        expiryDate: consentExpiry,
        dataRange: {
          startDate: consentStart,
          endDate: new Date(),
        },
        sessionId: req.headers.get('x-session-id') || undefined,
        ipAddress: req.headers.get('x-forwarded-for') || req.ip,
        userAgent: req.headers.get('user-agent') || undefined,
      });

      await bankConsent.save();
    }

    return NextResponse.json(
      {
        success: true,
        consentId: consentResponse.consentId,
        consentHandle: consentResponse.consentHandle,
        approvalUrl: consentResponse.redirectUrl,
        message: 'Consent request created. Redirecting to bank approval...',
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[INITIATE_CONSENT]', error);
    return NextResponse.json(
      {
        error: error.message || 'Failed to initiate consent',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
