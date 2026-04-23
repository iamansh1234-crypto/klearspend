import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'secret-key';
const EMAIL_VERIFICATION_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

export interface TokenPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

// Generate JWT token for session
export function generateToken(payload: TokenPayload, expiresIn = '7d'): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

// Verify JWT token
export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    return null;
  }
}

// Generate email verification token (short-lived)
export function generateEmailVerificationToken(): { token: string; expiresAt: Date } {
  const randomBytes = require('crypto').randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + EMAIL_VERIFICATION_EXPIRY);
  return { token: randomBytes, expiresAt };
}

// Verify email token
export function isValidEmailToken(tokenExpiry: Date | null): boolean {
  if (!tokenExpiry) return false;
  return new Date() < tokenExpiry;
}
