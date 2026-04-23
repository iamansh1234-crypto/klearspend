# Authentication System - Quick Reference

## 🎯 Immediate Setup Checklist

- [x] AuthContext created and wrapped in Providers
- [x] Middleware configured for route protection
- [x] Session storage utilities set up
- [x] logout functionality available
- [x] Auto-redirects on login/logout
- [x] Onboarding state management
- [x] Session sync across tabs

## 🚀 Quick Start

### 1. Add LogoutButton to Header
```tsx
import { LogoutButton } from '@/components/LogoutButton';

export function Header() {
  return (
    <header>
      <span>Klear Spend</span>
      <LogoutButton variant="text" />
    </header>
  );
}
```

### 2. Show User Info in Dashboard
```tsx
import { useAuth } from '@/context/AuthContext';

export function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div>
      <h1>Welcome, {user?.name}!</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### 3. Protected Page Example
```tsx
import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <div>
        <h1>Your Profile</h1>
        {/* Content here */}
      </div>
    </ProtectedRoute>
  );
}
```

### 4. Use SessionGuard in Layout
```tsx
import { SessionGuard } from '@/components/SessionGuard';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionGuard>
      <div>
        {/* Navigation */}
        {children}
      </div>
    </SessionGuard>
  );
}
```

## 📱 User Flows

### Login Flow
1. User visits `/signin`
2. Enters email/password
3. SignIn handler calls `signIn('credentials', {...})`
4. next-auth validates and creates session
5. AuthContext detects session and redirects to `/dashboard`
6. User never redirected back to login

### Logout Flow
1. User clicks LogoutButton
2. `logout()` function called
3. localStorage cleared
4. `signOut()` called
5. Session destroyed
6. Auto-redirect to `/signin`

### Access Protected Route Without Login
1. User navigates to `/dashboard`
2. AuthContext checks session
3. No session found
4. AuthContext redirects to `/signin`

### Returning User
1. App loads
2. AuthContext checks next-auth session
3. Session exists (from HTTP-only cookie)
4. If user on login page → auto-redirect to `/dashboard`
5. If user on homepage → auto-redirect to `/dashboard`

## 🔧 API Endpoints to Update

Update your sign-up endpoint to emit logout on account creation:

```tsx
// src/app/api/auth/signup/route.ts
import { saveSession } from '@/lib/sessionManagement';

export async function POST(req: Request) {
  // ... create user ...
  
  // After user creation, trigger email verification
  // Session will be created after email verification
  
  return NextResponse.json({ 
    success: true,
    message: 'Check your email to verify' 
  });
}
```

## 🎨 Components Available

| Component | Purpose | Usage |
|-----------|---------|-------|
| `AuthProvider` | Context wrapper | Wrap in Providers |
| `useAuth()` | Auth hook | Access in any client component |
| `LogoutButton` | Logout UI | Add to header/profile |
| `ProtectedRoute` | Route wrapper | Wrap protected pages |
| `SessionGuard` | Loading wrapper | Wrap layouts |
| `OnboardingGate` | Onboarding check | Already in root layout |
| `AuthStatus` | Debug component | Dev/testing only |

## 🎮 Testing Scenarios

### Test 1: First-Time Signup
1. Clear cookies and localStorage
2. Visit `http://localhost:3000`
3. Should see onboarding
4. Go to signup → create account
5. Verify email
6. Should auto-redirect to dashboard

### Test 2: Return User
1. Sign up and verify email
2. Close browser
3. Open app again
4. Should auto-redirect to dashboard (skip login)

### Test 3: Logout
1. On dashboard, click logout
2. Should redirect to `/signin`
3. Try accessing `/dashboard` directly
4. Should redirect to `/signin` again

### Test 4: Multiple Tabs
1. Open app in tab 1, login
2. Open app in tab 2
3. Logout in tab 2
4. Tab 1 should also sign out automatically

### Test 5: Session Expiry
1. Login to app
2. Check localStorage expiry time
3. Wait for expiry (or manually set past time)
4. Refresh page
5. Should redirect to sign in

## 🐛 Common Issues & Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| Stuck on login after signup | Router not pushing | Check signIn handler has `router.push('/dashboard')` |
| Can access login when logged in | AuthContext not active | Verify AuthProvider wraps app |
| Protected routes accessible without login | Middleware not configured | Check `matcher` in middleware.ts |
| Session not persisting | localStorage disabled | Check browser settings |
| User stuck in loading loop | Missing KlearLoader component | Import KlearLoader properly |

## 📊 State Management Flow

```
App Start
  ↓
Check next-auth session (server)
  ↓
SessionProvider loads session
  ↓
AuthProvider runs client-side
  ↓
Check localStorage for session cache
  ↓
Compare with next-auth session
  ↓
If mismatch → reload page
  ↓
Check current route vs auth state
  ↓
Auto-redirect if needed
  ↓
App ready
```

## 🔐 Security Checklist

- [x] Passwords hashed with bcryptjs
- [x] Email verification required
- [x] HTTP-only cookies for sessions
- [x] CSRF protection via next-auth
- [x] Protected API routes
- [x] Auto-logout on expiry
- [x] Session sync across tabs
- [x] XSS prevention (React sanitizes)

## 📝 Next Steps

1. Test the signup/login flow
2. Add logout button to Header component
3. Update dashboard layout to use SessionGuard
4. Add user profile page with logout option
5. Test cross-tab session sync
6. Set up session expiry notifications (optional)
7. Add "Remember Me" functionality (optional)
