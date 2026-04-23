/**
 * Session Management Utilities
 * Handles localStorage persistence and session state
 */

export const SESSION_STORAGE_KEY = 'klear_user_session';
export const ONBOARDING_KEY = 'onboardingCompleted';

export interface SessionData {
  isLoggedIn: boolean;
  userId?: string;
  userEmail?: string;
  userName?: string;
  loginTime?: number;
  expiresAt?: number;
}

/**
 * Save session to localStorage
 */
export function saveSession(data: Partial<SessionData>) {
  if (typeof window === 'undefined') return;

  try {
    const currentSession = getSession();
    const updatedSession: SessionData = {
      ...currentSession,
      ...data,
      loginTime: data.isLoggedIn ? Date.now() : currentSession.loginTime,
      expiresAt: data.isLoggedIn ? Date.now() + 24 * 60 * 60 * 1000 : undefined, // 24 hours
    };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedSession));
  } catch (error) {
    console.error('Error saving session:', error);
  }
}

/**
 * Get session from localStorage
 */
export function getSession(): SessionData {
  if (typeof window === 'undefined') {
    return { isLoggedIn: false };
  }

  try {
    const stored = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!stored) {
      return { isLoggedIn: false };
    }

    const session = JSON.parse(stored) as SessionData;

    // Check if session is expired
    if (session.expiresAt && session.expiresAt < Date.now()) {
      clearSession();
      return { isLoggedIn: false };
    }

    return session;
  } catch (error) {
    console.error('Error reading session:', error);
    return { isLoggedIn: false };
  }
}

/**
 * Clear session from localStorage
 */
export function clearSession() {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(ONBOARDING_KEY);
  } catch (error) {
    console.error('Error clearing session:', error);
  }
}

/**
 * Check if session is valid and not expired
 */
export function isSessionValid(): boolean {
  const session = getSession();
  return session.isLoggedIn && (!session.expiresAt || session.expiresAt > Date.now());
}

/**
 * Mark onboarding as completed
 */
export function markOnboardingComplete() {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ONBOARDING_KEY, 'true');
}

/**
 * Check if onboarding is completed
 */
export function hasOnboardingCompleted(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(ONBOARDING_KEY) === 'true';
}

/**
 * Clear onboarding flag (for logout or reset)
 */
export function clearOnboardingFlag() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ONBOARDING_KEY);
}
