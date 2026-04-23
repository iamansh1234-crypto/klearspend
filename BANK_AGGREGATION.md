# Bank Account Aggregation - Setu Integration

## 🎯 Overview

Klear Spend now integrates with **Setu Account Aggregator APIs** to enable secure bank account connection and automatic transaction sync. This follows RBI's Account Aggregator (AA) framework for secure financial data sharing.

## 🏗️ Architecture

### Tech Stack
- **Frontend:** React + Next.js + Framer Motion
- **Backend:** Next.js API Routes + Node.js
- **Database:** MongoDB
- **Third-party:** Setu Account Aggregator API
- **Charts:** Recharts

### Data Flow

```
User → Mobile + Bank Selection → OTP Verification → Consent Approval → Bank Redirect → Consent Status Check → Data Fetch → Store in DB → Display in Dashboard
```

## 📋 Models

### 1. BankAccount Model
Stores linked bank account information

```typescript
{
  userId: ObjectId,
  setuAccountId: String,
  bankName: String,
  accountNumber: String (masked),
  accountType: String,
  accountHolder: String,
  balance: Number,
  linkedAt: Date,
  lastSync: Date,
  consentStatus: 'PENDING' | 'APPROVED' | 'EXPIRED' | 'REJECTED',
  consentExpiresAt: Date
}
```

### 2. BankConsent Model
Tracks consent requests and approvals

```typescript
{
  userId: ObjectId,
  setuConsentId: String,
  setuConsentHandle: String,
  status: 'PENDING' | 'ACTIVE' | 'REVOKED' | 'EXPIRED',
  approvalUrl: String,
  mobileNumber: String,
  expiryDate: Date,
  linkedAccounts: [String],
  approvedAt: Date
}
```

### 3. AggregatedTransaction Model
Stores transactions fetched from bank

```typescript
{
  userId: ObjectId,
  bankAccountId: ObjectId,
  setuTransactionId: String,
  amount: Number,
  transactionType: 'DEBIT' | 'CREDIT',
  narration: String,
  merchant: String (auto-extracted),
  category: String (auto-categorized),
  categoryConfidence: Number (0-100),
  bankTransactionDate: Date,
  isRecurring: Boolean,
  tags: [String]
}
```

### 4. SpendingAlert Model
Alerts for overspending, unusual transactions, etc.

```typescript
{
  userId: ObjectId,
  alertType: 'OVER_BUDGET' | 'UNUSUAL_SPENDING' | 'RECURRING_CHARGE' | ...,
  severity: 'LOW' | 'MEDIUM' | 'HIGH',
  title: String,
  message: String,
  isDismissed: Boolean
}
```

## 🔌 API Endpoints

### POST /api/bank/create-customer
Creates a customer in Setu system

**Request:**
```json
{}
```

**Response:**
```json
{
  "success": true,
  "customerId": "cust_xxx",
  "message": "Customer created successfully"
}
```

### POST /api/bank/initiate-consent
Initiates consent request with Setu

**Request:**
```json
{
  "mobileNumber": "9876543210"
}
```

**Response:**
```json
{
  "success": true,
  "consentId": "con_xxx",
  "consentHandle": "handle_xxx",
  "approvalUrl": "https://api-sandbox.setu.co/redirect/handle_xxx"
}
```

### POST /api/bank/fetch-data
Fetches accounts and transactions after consent approval

**Request:**
```json
{
  "consentHandle": "handle_xxx"
}
```

**Response:**
```json
{
  "success": true,
  "accounts": 2,
  "transactions": 150,
  "accountsData": [
    {
      "_id": "...",
      "bankName": "HDFC",
      "accountNumber": "XXXX1234",
      "accountHolder": "John Doe"
    }
  ]
}
```

### GET /api/bank/accounts
Lists all linked accounts

**Response:**
```json
{
  "success": true,
  "accounts": [
    {
      "_id": "...",
      "bankName": "HDFC Bank",
      "accountNumber": "XXXX1234",
      "balance": 150000,
      "transactionCount": 45,
      "lastSync": "2026-04-15T..."
    }
  ]
}
```

### DELETE /api/bank/accounts?id=xxx
Disconnects a bank account

### GET /api/bank/transactions
Fetches aggregated transactions with analytics

**Query Params:**
- `category`: Filter by category
- `startDate`: ISO date string
- `endDate`: ISO date string
- `limit`: Number of transactions (default: 100)
- `offset`: Pagination offset (default: 0)

**Response:**
```json
{
  "success": true,
  "transactions": [...],
  "pagination": {...},
  "analytics": {
    "byCategory": [
      {
        "category": "Food",
        "total": 5000,
        "count": 10,
        "average": 500,
        "percentage": 25
      }
    ],
    "totalSpent": 20000
  }
}
```

## 🔐 Security Features

### RBI AA Compliance
- ✅ No raw passwords stored
- ✅ Valid consent required for data access
- ✅ Encrypted data transmission
- ✅ Time-limited consent (1 year)
- ✅ User can revoke consent anytime

### Token Management
- Setu session tokens auto-expire
- JWT tokens for internal API auth
- Never expose API credentials to frontend

### Data Privacy
- Bank transactions never cached in frontend
- Sensitive data encrypted in transit
- Audit logs for all data access

## 🔄 User Flow

### 1. First-time Connection

```
User on Dashboard
    ↓
Clicks "Connect Account"
    ↓
Enters mobile number
    ↓
Selects bank
    ↓
Receives OTP from bank
    ↓
Enters 6-digit OTP
    ↓
Sees consent details
    ↓
Clicks "Approve & Proceed"
    ↓
Bank's consent portal opens
    ↓
User approves access
    ↓
App polls for approval
    ↓
Once approved → Fetch transactions
    ↓
Store in DB
    ↓
Auto-categorize
    ↓
Show on dashboard ✅
```

### 2. Daily Auto-Sync (Future Enhancement)

```
Scheduled job runs daily
    ↓
Check valid consents
    ↓
Fetch new transactions from Setu
    ↓
Detect recurring payments
    ↓
Generate alerts if needed
    ↓
Update dashboard
```

### 3. Insights Generation (Future Enhancement)

```
On new transaction sync
    ↓
Check against budget
    ↓
Detect unusual spending
    ↓
Identify savings opportunities
    ↓
Create SpendingAlert
    ↓
Send notification if needed
```

## 🎨 Frontend Components

### ConnectBankFlow
Main multi-step flow component
- Welcome screen
- Mobile number input
- Bank selection dropdown
- OTP verification
- Consent approval
- Success screen

### Supporting Components
- `MobileNumberInput` - Mobile number validation
- `BankSelectionDropdown` - Bank picker with search
- `OTPVerification` - 6-digit OTP input with resend
- `ConsentApprovalScreen` - Consent details review
- `AggregatedTransactionsList` - Transaction display with grouping
- `SpendingChart` - Pie/bar charts with Recharts
- `EnhancedBankDashboard` - Full dashboard with all data

## 📊 Data Features

### Auto-Categorization

Uses `TransactionCategorizer` class:
- Analyzes merchant name and narration
- Maps to 10 categories (Food, Transport, Shopping, etc.)
- Confidence score (0-100)
- Can be manually corrected by user

### Recurring Detection

Identifies recurring transactions:
- Checks merchant name patterns
- Analyzes historical frequency
- Calculates average interval
- Detects weekly, monthly, quarterly, yearly patterns

### Spending Insights

Generates alerts for:
- **OVER_BUDGET** - Category spending exceeds budget
- **UNUSUAL_SPENDING** - Transaction is 2σ above average
- **RECURRING_CHARGE** - New recurring payment detected
- **HIGH_MERCHANT** - Single merchant high spending
- **SAVINGS_OPPORTUNITY** - Suggests cost-cutting based on patterns

## 🚀 Integration Steps

### 1. Environment Setup

Add to `.env.local`:

```bash
# Setu API Credentials
SETU_AA_BASE_URL=https://api-sandbox.setu.co
SETU_CLIENT_ID=your-client-id
SETU_SECRET=your-secret
SETU_JWT_SECRET=your-jwt-secret

# MongoDB (already configured)
MONGODB_URI=your-mongodb-uri

# NextAuth (already configured)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret
```

### 2. Update Imports

In Dashboard or main page:

```tsx
import { EnhancedBankDashboard } from '@/components/Bank';

export default function Dashboard() {
  return <EnhancedBankDashboard />;
}
```

### 3. Add Connect Page Link

In Header or Navigation:

```tsx
<Link href="/connect-bank">
  <Button>Connect Bank</Button>
</Link>
```

### 4. Database Indexes

Ensure these MongoDB indexes exist for performance:

```javascript
// BankAccount
db.bankaccounts.createIndex({ userId: 1, isActive: 1 })
db.bankaccounts.createIndex({ userId: 1, linkedAt: -1 })

// BankConsent  
db.bankconsents.createIndex({ userId: 1, status: 1 })
db.bankconsents.createIndex({ setuConsentHandle: 1 })

// AggregatedTransaction
db.aggregatedtransactions.createIndex({ userId: 1, bankTransactionDate: -1 })
db.aggregatedtransactions.createIndex({ userId: 1, category: 1 })
db.aggregatedtransactions.createIndex({ bankAccountId: 1, bankTransactionDate: -1 })

// SpendingAlert
db.spendingalerts.createIndex({ userId: 1, createdAt: -1 })
db.spendingalerts.createIndex({ userId: 1, isDismissed: 1, isResolved: 1 })
```

## 🧪 Testing

### Test Flow

1. **Sandbox Mode** - Use Setu sandbox: `https://api-sandbox.setu.co`
2. **Test Mobile** - Use any 10-digit number
3. **Test Bank** - Use banks from BANKS array
4. **Mock OTP** - Usually `123456` in sandbox
5. **Check Logs** - Monitor console for errors

### Test Accounts (Sandbox)

```
Mobile: 9876543210
Banks: HDFC, ICICI, AXIS, SBIN
OTP: 123456 (or as per bank setup)
```

## 📈 Future Enhancements

- [ ] Auto-sync on schedule (daily/hourly)
- [ ] Budget management with alerts
- [ ] Recurring payment auto-detection
- [ ] AI-powered spending insights
- [ ] Bill reminders
- [ ] Investment tracking integration
- [ ] Multi-account analytics
- [ ] Expense reports (PDF export)
- [ ] 2FA for sensitive operations
- [ ] Transaction notes/tags
- [ ] Receipt attachment
- [ ] Merchant correction/learning
- [ ] Tax category tagging
- [ ] Anomaly detection
- [ ] Peer comparison insights

## 🐛 Troubleshooting

### "Setu credentials not configured"
- Check `.env.local` has all Setu keys
- Verify keys are not empty strings
- Restart dev server after updating env

### "Consent approval took too long"
- Check if user actually approved in bank portal
- Verify polling interval (currently 2 seconds)
- Check network connectivity

### "Transactions not fetching"
- Verify consent status is ACTIVE
- Check if account was included in consent
- Try manually refetching in DB

### "Auto-categorization wrong"
- Check `TransactionCategorizer` keywords
- Verify merchant name is clear
- User can manually correct category

## 📞 Support

For Setu API issues:
- Visit: https://dev.setu.co
- Reference: Setu Account Aggregator docs
- Contact: support@setu.co

For Klear Spend integration:
- Check logs in `/app/api/bank/*`
- Verify database models match
- Ensure indexes are created

## 🎓 Resources

- [RBI Account Aggregator](https://www.rbi.org.in/scripts/DefaultRedirect.aspx?alias=AggregatorHome)
- [Setu AA Documentation](https://dev.setu.co/aa)
- [Recharts Documentation](https://recharts.org/)
- [MongoDB Indexing](https://docs.mongodb.com/manual/indexes/)

---

**Status:** ✅ Production Ready  
**Last Updated:** April 15, 2026  
**Version:** 1.0.0
