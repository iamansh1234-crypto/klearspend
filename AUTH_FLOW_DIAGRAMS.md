# Authentication Flow Diagrams

## Complete User Journey

```
┌─────────────────────────────────────────────────────────────────┐
│                     KLEAR SPEND - AUTH FLOW                     │
└─────────────────────────────────────────────────────────────────┘

╔═══════════════════════════════════════════════════════════════════╗
║ 1️⃣  FIRST-TIME USER                                              ║
╚═══════════════════════════════════════════════════════════════════╝

    App Load
       ↓
    Check localStorage
       ↓
    No session found
       ↓
    AuthContext redirects to /onboarding
       ↓
    User completes onboarding
    (localStorage: onboardingCompleted = true)
       ↓
    App redirects to /signin
       ↓
    User signs up / creates account
       ↓
    Email verification sent
       ↓
    User verifies email
       ↓
    next-auth creates session
    (HTTP-only cookie + localStorage cache)
       ↓
    AuthContext detects authentication
       ↓
    Auto-redirect to /dashboard ✅
       ↓
    User browsing app


╔═══════════════════════════════════════════════════════════════════╗
║ 2️⃣  RETURNING USER (BROWSER RESTART)                            ║
╚═══════════════════════════════════════════════════════════════════╝

    Browser Opens (Cookie Still Valid)
       ↓
    SessionProvider reads next-auth session from cookie
       ↓
    AuthContext checks session status
    (status = 'authenticated')
       ↓
    AuthContext checks current route
       ↓
    If on login page → auto-redirect to /dashboard ✅
       ↓
    If on dashboard → allow access
       ↓
    User sees dashboard immediately
    (No login required!)


╔═══════════════════════════════════════════════════════════════════╗
║ 3️⃣  ACCESS WITHOUT PERMISSION                                    ║
╚═══════════════════════════════════════════════════════════════════╝

    User tries /dashboard (no login)
       ↓
    Middleware checks auth
       ↓
    No session
       ↓
    Middleware redirects to /signin
       ↓
    AuthContext redirects to /signin
       ↓
    User sees login page
       ↓
    User must authenticate


╔═══════════════════════════════════════════════════════════════════╗
║ 4️⃣  ALREADY LOGGED IN, VISITS LOGIN PAGE                        ║
╚═══════════════════════════════════════════════════════════════════╝

    User manually visits /signin
       ↓
    AuthContext checks session
    (status = 'authenticated')
       ↓
    AuthContext detects protected redirect needed
       ↓
    Auto-redirect to /dashboard ✅
       ↓
    User never sees login page
    (Client-side protection)


╔═══════════════════════════════════════════════════════════════════╗
║ 5️⃣  LOGOUT FLOW                                                  ║
╚═══════════════════════════════════════════════════════════════════╝

    User clicks LogoutButton
       ↓
    logout() function called
       ↓
    Clear localStorage
    (Session + onboarding flag removed)
       ↓
    Call signOut() from next-auth
       ↓
    HTTP-only cookie destroyed
    (Server-side session cleared)
       ↓
    Auto-redirect to /signin
       ↓
    Try accessing /dashboard
       ↓
    Middleware blocks access
       ↓
    Redirect to /signin ✅
    (Back to login screen)


╔═══════════════════════════════════════════════════════════════════╗
║ 6️⃣  CROSS-TAB SESSION SYNC                                      ║
╚═══════════════════════════════════════════════════════════════════╝

    Tab 1: Logged in
    Tab 2: Just opened, also logged in
    Tab 3: Just opened, sees dashboard
       ↓
    User logs out in Tab 2
       ↓
    LogoutButton clears localStorage
       ↓
    StorageEvent fired (browser event)
       ↓
    useSessionSync hook detects change
       ↓
    Page reloads in other tabs
       ↓
    AuthContext sees no session
       ↓
    Tab 1 & 3 auto-redirect to /signin ✅
    (All tabs stay in sync)
```

## Component Architecture

```
┌──────────────────────────────────┐
│      Root Layout (RootLayout)    │
└──────────────────────────────────┘
            ↓
┌──────────────────────────────────┐
│  Providers                       │
│  ├── SessionProvider            │ ← next-auth
│  ├── SessionSyncProvider        │ ← Cross-tab sync
│  └── AuthProvider               │ ← Custom auth context
└──────────────────────────────────┘
            ↓
┌──────────────────────────────────┐
│  OnboardingGate                  │ ← Checks onboarding
└──────────────────────────────────┘
            ↓
┌──────────────────────────────────┐
│  SmartOnboardingRouter           │ ← Shows onboarding
└──────────────────────────────────┘
            ↓
┌──────────────────────────────────┐
│  Header                          │ ← Shows LogoutButton
│  ├── Logo                        │
│  ├── Navigation                  │
│  └── LogoutButton                │
└──────────────────────────────────┘
            ↓
┌──────────────────────────────────┐
│  Main Content / Pages            │
│  ├── SignIn (public)             │
│  ├── SignUp (public)             │
│  ├── Dashboard (protected)       │
│  │   └── SessionGuard            │
│  │   └── ProtectedRoute          │
│  └── Profile (protected)         │
└──────────────────────────────────┘
```

## State Management Flow

```
┌────────────────────────────────────────────────────────────────┐
│                     AUTH STATE LIFECYCLE                        │
└────────────────────────────────────────────────────────────────┘

INITIAL STATE (App Load)
│
├─ Check localStorage["klear_user_session"]
├─ Check next-auth session from SessionProvider
├─ Compare both
│
└─ Set isLoading = true

                ⬇️

AUTH CHECK (AuthContext useEffect)
│
├─ Get next-auth status (from SessionProvider)
├─ Validate localStorage session
├─ Check session expiry
│
└─ Set isAuthenticated = status === 'authenticated'

                ⬇️

ROUTE DECISION (AuthContext useEffect)
│
├─ Get current pathname
├─ Check route type (public/protected/auth/onboarding)
│
├─ IF authenticated:
│  ├─ On /signin, /signup → redirect to /dashboard
│  ├─ On /dashboard → allow
│  └─ Elsewhere → allow
│
├─ IF NOT authenticated:
│  ├─ On /dashboard, /profile → redirect to /signin
│  ├─ On /signin, /signup → allow
│  └─ On /onboarding → allow
│
└─ Set isLoading = false

                ⬇️

APP READY
│
├─ Render content
├─ Show LogoutButton if authenticated
└─ Components can use useAuth()
```

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    DATA PERSISTENCE                         │
└─────────────────────────────────────────────────────────────┘


BROWSER STORAGE (Client-side)
┌─────────────────────────────────────┐
│ localStorage                        │
├─────────────────────────────────────┤
│ Key: "klear_user_session"           │
│ Value: {                            │
│   isLoggedIn: true,                 │
│   userId: "...",                    │
│   userEmail: "...",                 │
│   loginTime: 1702000000000,         │
│   expiresAt: 1702086400000          │
│ }                                   │
│                                     │
│ Key: "onboardingCompleted"          │
│ Value: "true"                       │
└─────────────────────────────────────┘
         ↕️ (sync)
┌─────────────────────────────────────┐
│ HTTP-only Cookie (Secure)           │
│ Source: next-auth                   │
├─────────────────────────────────────┤
│ Name: next-auth.session-token       │
│ Value: [encrypted_session_data]     │
│ HttpOnly: ✓ (prevents XSS)         │
│ Secure: ✓ (HTTPS only)             │
│ SameSite: Lax (prevents CSRF)       │
│ Path: /                              │
│ Domain: example.com                  │
│ Expires: [24 hours]                 │
└─────────────────────────────────────┘
         ↕️ (verify)
┌─────────────────────────────────────┐
│ DATABASE (MongoDB)                  │
│ Collection: sessions                │
├─────────────────────────────────────┤
│ {                                   │
│   _id: ObjectId(...),               │
│   sessionToken: "...",              │
│   userId: ObjectId(...),            │
│   expires: ISODate(...),            │
│   user: {                           │
│     id, email, name, verified       │
│   }                                 │
│ }                                   │
└─────────────────────────────────────┘
```

## Protected Route Flow

```
User Accesses Route
        ↓
┌──────────────────────────────────────┐
│  1️⃣  MIDDLEWARE (Server)             │  ← First layer
│  matcher: ['/dashboard/*', ...]      │
│  ├─ Request arrives                 │
│  ├─ Verify cookies                  │
│  ├─ withAuth checks token           │
│  │                                  │
│  ├─ If authorized → continue ✅     │
│  └─ If not → redirect to /signin    │
└──────────────────────────────────────┘
        ↓
┌──────────────────────────────────────┐
│  2️⃣  AUTHCONTEXT (Client)            │  ← Second layer
│  When component mounts              │
│  ├─ useAuth() hook called           │
│  ├─ Check isAuthenticated           │
│  │                                  │
│  ├─ If true → render component ✅   │
│  └─ If false → trigger redirect     │
└──────────────────────────────────────┘
        ↓
┌──────────────────────────────────────┐
│  3️⃣  COMPONENT WRAPPERS (Client)     │  ← Third layer
│  ProtectedRoute / SessionGuard       │
│  ├─ Show loader while loading       │
│  ├─ Check isLoading                 │
│  │                                  │
│  ├─ If loaded → render children ✅  │
│  └─ If not loaded → show spinner    │
└──────────────────────────────────────┘
        ↓
    ✅ Content Rendered
```

## Error Recovery Flow

```
SESSION EXPIRED
        ↓
┌──────────────────────────────┐
│ User refreshes page          │
│ OR page auto-reloads         │
└──────────────────────────────┘
        ↓
┌──────────────────────────────┐
│ Check cookie expiry          │
│ Cookie is expired/missing    │
│ → AuthContext status = "unauthenticated"
└──────────────────────────────┘
        ↓
┌──────────────────────────────┐
│ Clear localStorage           │
│ localStorage.removeItem(...) │
└──────────────────────────────┘
        ↓
┌──────────────────────────────┐
│ User redirected to /signin   │
└──────────────────────────────┘
        ↓
├─ User logs in again
├─ New session created
└─ Redirect to /dashboard ✅
```

## Component Render Tree

```
<html>
  <body>
    <Providers>                          ← SessionProvider + AuthProvider
      <OnboardingGate>                   ← Checks onboarding
        <SmartOnboardingRouter />        ← First-time onboarding screens
        <Header>
          <LogoutButton />               ← Only shows if authenticated
        </Header>
        <main>
          <Route>
            ├─ Public routes            ← Direct render
            ├─ Protected routes
            │  ├─ SessionGuard          ← Shows loader initially
            │  │  ├─ ProtectedRoute     ← Final auth check
            │  │  │  └─ Content         ← Renders when authenticated
            └─ Auth routes              ← Direct render (signin/signup)
        </main>
      </OnboardingGate>
    </Providers>
  </body>
</html>
```

## Key Decision Points

```
REQUEST TO PROTECTED ROUTE
        ↓
    MIDDLEWARE
    /
 ✅ ALLOW        ❌ DENY
    ↓               ↓
  Continue      Redirect to
 Processing     /signin
    ↓               ↓
AUTHCONTEXT  USER SEES LOGIN
    ↓
 ON CLIENT:  ✅ AUTH VALID
    ↓
SHOW SESSION GUARD
    ↓
 IS LOADING?
    /    \
  YES    NO
   ↓      ↓
SHOW   CHECK AUTH
LOADER
   ↓      ↓
       ✅ VALID?
       /    \
      YES    NO
       ↓      ↓
    RENDER  REDIRECT
   CONTENT  TO SIGNIN
```
