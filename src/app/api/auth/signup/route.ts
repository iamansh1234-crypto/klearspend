import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { sendVerificationEmail } from '@/lib/email';
import { generateEmailVerificationToken } from '@/lib/jwt';

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, country, passwordHash } = await req.json();

    // Validation
    if (!name || !email || !phone || !passwordHash) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      );
    }

    // Generate verification token
    const { token, expiresAt } = generateEmailVerificationToken();

    // Create new user
    const user = new User({
      name,
      email,
      phone,
      country: country || 'IN',
      passwordHash,
      emailVerified: false,
      emailVerificationToken: token,
      emailVerificationTokenExpiry: expiresAt,
    });

    await user.save();

    // Send verification email
    const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify-email?token=${token}&email=${encodeURIComponent(email)}`;
    await sendVerificationEmail(email, name, verificationUrl);

    return NextResponse.json(
      {
        message: 'User created successfully. Please verify your email.',
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
