# Authentication System - Klear Spend

## Overview

This document describes the complete authentication flow for Klear Spend, including session persistence, protected routing, and user state management.

## Architecture

### Components & Files

1. **AuthContext** (`src/context/AuthContext.tsx`)
   - Central auth state management
   - Handles session persistence
   - Manages onboarding state
   - Automatic redirects based on auth status

2. **Providers** (`src/components/Providers.tsx`)
   - Wraps SessionProvider (next-auth) and AuthProvider
   - Must wrap entire application

3. **Middleware** (`src/middleware.ts`)
   - Server-side route protection
   - Redirects unauthenticated users away from protected routes
   - Configured for: `/dashboard`, `/profile`, protected API routes

4. **Session Management** (`src/lib/sessionManagement.ts`)
   - localStorage utilities
   - Session persistence (24-hour expiry)
   - Onboarding flag management

5. **Custom Hooks** (`src/hooks/useAuthHooks.ts`)
   - `useIsPublicRoute()` - Check if current route is public
   - `useIsProtectedRoute()` - Check if current route is protected
   - `useRouteCategory()` - Get route category (public/protected/auth/onboarding)
   - `useEmailValidator()` - Email validation
   - `usePasswordValidator()` - Password strength checker

6. **Components**
   - `LogoutButton.tsx` - Logout button with error handling
   - `ProtectedRoute.tsx` - Wrapper for protected routes
   - `OnboardingGate.tsx` - Manages onboarding flow
   - `SessionGuard.tsx` - Shows loader during auth checks

## User Flow

### 1. First-Time User (No Account)

```
App Load
  ↓
Check session in localStorage
  ↓
No session found
  ↓
→ Redirect to /onboarding
  ↓
Complete onboarding (flag saved to localStorage)
  ↓
→ Redirect to /signin
```

### 2. Sign-Up Flow

```
/signin
  ↓
User clicks "Create account" → /signup
  ↓
Complete signup form
  ↓
Create account in DB
  ↓
Show email verification prompt
  ↓
Verify email
  ↓
next-auth creates session
  ↓
→ Auto-redirect to /dashboard (via AuthContext)
```

### 3. Returning User (Already Logged In)

```
App Load
  ↓
Check next-auth session
  ↓
Session exists & valid
  ↓
AuthContext detects auth status
  ↓
If on login page (/signin, /signup)
  ↓
→ Auto-redirect to /dashboard ✓
  ↓
User stays on dashboard
```

### 4. Try to Access Protected Route Without Auth

```
User navigates to /dashboard
  ↓
Middleware checks auth
  ↓
No session found
  ↓
→ Middleware redirects to /signin
```

### 5. Logout Flow

```
User clicks logout button
  ↓
LogoutButton calls logout() from useAuth()
  ↓
Clear localStorage (session + onboarding flag)
  ↓
Call signOut() from next-auth
  ↓
Session destroyed server-side
  ↓
→ Redirect to /signin
```

## Key Features

### ✅ Session Persistence
- Sessions stored in localStorage with 24-hour expiry
- next-auth handles server-side session via HTTP-only cookies
- Automatic session validation on app load

### ✅ Protected Routes
- Middleware requires auth for: `/dashboard`, `/profile`, protected API routes
- Unauthenticated users redirected to `/signin`
- Error pages redirect to `/signin`

### ✅ Reverse Protection
- Already logged-in users trying to access `/signin`, `/signup` auto-redirect to `/dashboard`
- Prevents login screen from being visible to authenticated users

### ✅ Onboarding Management
- First-time users see onboarding screens before login
- Flag stored in localStorage
- Can be cleared on logout to show onboarding again on re-signup

### ✅ Auto-Redirects
- Smart client-side redirects via AuthContext
- Based on authentication status and route type
- Smooth loading state with KlearLoader

### ✅ Password Security
- Passwords hashed with bcryptjs (8+ characters)
- Optional password strength indicator via `usePasswordValidator()`
- Email verification required before login

## Usage Examples

### Using Auth Context in Components

```tsx
'use client';

import { useAuth } from '@/context/AuthContext';

export function MyComponent() {
  const { isAuthenticated, user, logout, isLoading } = useAuth();

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      {isAuthenticated ? (
        <>
          <p>Welcome, {user?.name}!</p>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <p>Please sign in</p>
      )}
    </div>
  );
}
```

### Protecting a Route Component

```tsx
import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  );
}
```

### Using SessionGuard in Layouts

```tsx
import { SessionGuard } from '@/components/SessionGuard';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionGuard>
      <DashboardContent>
        {children}
      </DashboardContent>
    </SessionGuard>
  );
}
```

### Adding Logout to Header

```tsx
import { LogoutButton } from '@/components/LogoutButton';

export default function Header() {
  return (
    <header>
      <Logo />
      <nav>
        <Link href="/profile">Profile</Link>
        <LogoutButton variant="text" />
      </nav>
    </header>
  );
}
```

### Route Category Detection

```tsx
'use client';

import { useRouteCategory, useIsProtectedRoute } from '@/hooks/useAuthHooks';

export function NavBar() {
  const routeCategory = useRouteCategory();
  const isProtected = useIsProtectedRoute();

  return (
    <div>
      {isProtected && <ProtectedIndicator />}
      {routeCategory === 'onboarding' && <SkipButton />}
    </div>
  );
}
```

## localStorage Structure

### Session Data
```javascript
// Key: 'klear_user_session'
{
  isLoggedIn: true,
  userId: "user_id_here",
  userEmail: "user@example.com",
  userName: "John Doe",
  loginTime: 1702000000000,
  expiresAt: 1702086400000  // 24 hours later
}
```

### Onboarding Flag
```javascript
// Key: 'onboardingCompleted'
"true"  // String value
```

## Routes Reference

### Public Routes (No Auth Required)
- `/` - Homepage
- `/signin` - Sign in page
- `/signup` - Sign up page
- `/verify-email` - Email verification
- `/onboarding` - Onboarding flow

### Protected Routes (Auth Required)
- `/dashboard` - Main dashboard
- `/dashboard/*` - All dashboard sub-pages
- `/profile` - User profile
- `/api/transactions/*` - Transaction API
- `/api/insights/*` - Insights API
- `/api/gamification/*` - Gamification API

### Auto-Redirects
| Current Route | User State | Redirect To |
|---------------|-----------|-------------|
| `/signin` | Authenticated | `/dashboard` |
| `/signup` | Authenticated | `/dashboard` |
| `/verify-email` | Authenticated | `/dashboard` |
| `/dashboard` | Not Auth | `/signin` |
| `/profile` | Not Auth | `/signin` |
| `/onboarding` | Authenticated | `/dashboard` |
| `/` | Authenticated | `/dashboard` |

## Environment Variables

```bash
# .env.local
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Security Considerations

1. **Password Requirements**
   - Minimum 8 characters
   - Hashed with bcryptjs (10 salt rounds)
   - Email verification required before first login

2. **Session Expiry**
   - next-auth handles server-side session (secure HTTP-only cookie)
   - localStorage acts as client-side cache
   - 24-hour expiry on localStorage session

3. **CSRF Protection**
   - All POST requests use next-auth's CSRF tokens
   - Credentials provider validates source

4. **XSS Prevention**
   - No inline scripts
   - User input sanitized by React
   - Metadata sanitized before display

## Troubleshooting

### User stays on login page after signing in
- Check if `router.push('/dashboard')` is in the signIn handler
- Verify AuthContext is wrapped in Providers
- Check browser console for errors

### User can still access /signin after logging in
- Ensure AuthContext routing logic is active
- Check if isLoading is preventing redirects
- Clear browser cache and cookies

### Logout doesn't work
- Verify `clearSession()` is called before `signOut()`
- Check if next-auth is properly configured
- Ensure NEXTAUTH_SECRET is set in env

### Protected routes accessible without auth
- Verify middleware.ts is correctly configured
- Check if route is in the matcher array
- Ensure `withAuth` wrapper is applied

## Future Enhancements

- [ ] Remember me functionality (extend session)
- [ ] Multi-device logout (logout from all devices)
- [ ] Login activity logs
- [ ] 2FA/MFA support
- [ ] OAuth providers (Google, Apple, etc.)
- [ ] Session invalidation on password change
- [ ] Automatic session refresh before expiry
