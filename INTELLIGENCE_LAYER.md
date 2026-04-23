# Intelligence & Insight Layer - Complete Implementation

## Overview

The Intelligence & Insight Layer is a multi-phase analysis system that transforms raw transaction data into actionable, non-advisory insights. It combines deterministic rules, machine learning-based anomaly detection, and LLM-powered explanations to help users understand their financial patterns.

## Architecture

### Phase 1: Deterministic Logic (Rule-based)

**Income Detection**
- Detects income transactions using household rules
- Rule 1: Category = 'Invest' (explicit income marking)
- Rule 2: Amount > 2x average expense (implicit income pattern)
- Returns: List of probable income transactions

**Threshold-based Alerts**
- Compares monthly spending by category against configurable thresholds
- Default thresholds: Food ₹10K, Transport ₹5K, Shopping ₹15K, etc.
- Severity based on breach percentage (low: <25%, medium: 25-50%, high: >50%)

**Rolling Averages**
- Calculates 30-day rolling average for each spending category
- Helps identify short-term trends vs long-term patterns
- Includes min/max bounds for context

**Trend Analysis**
- Compares 3-month spending trajectory for each category
- Returns: increasing/decreasing/stable with percentage change
- Triggers alert if variance > 25%

### Phase 2: ML/AI Layer - Anomaly Detection

**Z-Score Based Detection**
- Calculates standard deviation and mean for each category
- Z-score = (current_value - mean) / std_dev
- Threshold: |Z-score| > 2 indicates anomaly
- More sensitive: |Z-score| > 3 = high severity

**Personal Baseline Learning**
- Uses 90-day historical data to establish personal baseline
- Learns individual spending patterns per category
- Adapts to seasonal variations over time

**Anomaly Signals**
- Returns: Current value, baseline, Z-score, variance %
- Example: Food spending of ₹2000 when baseline is ₹800 (Z: 2.5)

### Phase 3: LLM Usage - Narrative & Nudges

**Insight Explanation** (Why This Alert?)
- Factual, data-driven explanation of detected pattern
- Example: "Your Food spending is ₹2000, compared to your baseline of ₹800."
- NO: predictions, advice, or prescriptive language

**Educational Nudges** (Learning Opportunity)
- Non-prescriptive observation to encourage reflection
- Example: "Many people find their Food spending varies by season. Do you notice a pattern?"
- NO: recommendations, suggestions, or calls to action

**Hard Rules for LLM**
- ✅ Factual observations
- ✅ Questions that encourage reflection
- ✅ Reference data and patterns
- ❌ No "you should"/"you must" language
- ❌ No financial advice
- ❌ No predictions framed as certainty

## Data Models

### Alert Model

```typescript
{
  _id: ObjectId
  userId: ObjectId
  title: string              // e.g., "Food Spending Alert (+₹500)"
  description: string        // LLM-generated explanation
  type: string              // 'income_drop' | 'spending_spike' | 'anomaly' | 'milestone' | 'educational'
  severity: string          // 'low' | 'medium' | 'high'
  metric: {
    name: string           // Category name
    value: number          // Current spending
    baseline: number       // Historical baseline
    variance: number       // Percentage change
  }
  reason: string           // Why rule triggered (deterministic)
  recommendation: string   // Educational nudge (LLM)
  triggerDate: Date
  isRead: boolean
  isResolved: boolean
}
```

## API Endpoints

### POST /api/insights/generate

**Purpose**: Generate all insights for a user (deterministic + ML + LLM)

**Process Flow**:
1. Fetch 90 days of transaction history
2. Phase 1: Run deterministic rules (income, thresholds, rolling averages)
3. Phase 2: Run anomaly detection (Z-score analysis)
4. Phase 3: Generate LLM explanations and nudges for each alert
5. Save alerts to database

**Response**:
```json
{
  "success": true,
  "message": "8 insights generated",
  "alerts": [...],
  "summary": {
    "incomeTransactionsDetected": 2,
    "thresholdBreaches": 3,
    "anomaliesDetected": 2,
    "totalAlertsGenerated": 8
  }
}
```

### GET /api/insights/generate?limit=10&unreadOnly=false

**Purpose**: Fetch user's alerts with filtering

**Query Parameters**:
- `limit`: Max results (default: 10)
- `unreadOnly`: Only show unread alerts (default: false)

**Response**:
```json
{
  "alerts": [...]
}
```

### PATCH /api/insights/[id]

**Purpose**: Mark alert as read or resolved

**Body**:
```json
{
  "isRead": true,
  "isResolved": false
}
```

### DELETE /api/insights/[id]

**Purpose**: Delete an alert

## UI Components

### InsightsPanel

**Features**:
- "Generate Insights" button to trigger analysis
- List of all alerts with expansion for details
- Color-coded severity (red: high, orange: medium, blue: low)
- Click to expand for full explanation and nudge
- Mark as read / Delete actions
- Info box explaining non-advisory approach

**Display Elements**:
- Alert title
- Alert type badge (Income Change, Spending Alert, Unusual Pattern, Insight)
- Metric summary (current, baseline, variance %)
- Expanded details: WHY section (reason), Insight section (recommendation)

## Integration Points

### On Dashboard
- Appears in main dashboard below transaction history
- Can be triggered manually via "Generate Insights" button
- Shows latest insights prominently

### Data Pipeline
- Reads from: Transaction database
- Writes to: Alert database
- Calls: Gemini LLM for explanations and nudges

## Usage Workflow

1. **User clicks "Generate Insights"**
   - System fetches transaction history
   - Runs all 3 phases of analysis
   - Creates alerts in database
   - Returns summary to UI

2. **Alerts Displayed**
   - User sees list of new insights
   - Severity visual indicators
   - Quick metric summaries

3. **User Explores Alert**
   - Clicks to expand
   - Reads explanation ("Why did this alert trigger?")
   - Reads nudge ("What can I learn from this?")
   - Marks as read or deletes

4. **Notifications**
   - Unread alerts indicated with blue dot
   - Recently triggered alerts sorted to top

## Example Insights Generated

### Income Spike Alert
```
Title: "Income Increase Detected (+25%)"
Type: income_drop (semantic)
Explanation: "Your monthly income is ₹1,25,000, compared to ₹1,00,000 last month."
Nudge: "Track seasonal income variations to understand your earning patterns better."
Severity: Low
```

### Spending Spike Alert
```
Title: "Food Spending Alert (+₹500)"
Type: spending_spike
Explanation: "Your Food spending is ₹2,500, compared to your threshold of ₹2,000."
Nudge: "Weekend groceries often account for spending spikes. Do you meal plan in advance?"
Severity: Medium (if 25-50% over threshold)
```

### Anomaly Alert
```
Title: "Unusual Entertainment Pattern (₹5,000)"
Type: anomaly
Explanation: "Your Entertainment spending of ₹5,000 is 3.2 standard deviations from your baseline of ₹800."
Nudge: "Entertainment spending varies widely month-to-month. Tracking these events helps identify patterns."
Severity: High (if Z-score > 3)
```

### Trend Alert
```
Title: "Transport Spending Trend (Increasing)"
Type: educational
Explanation: "Your Transport spending has increased by 35% over the last 3 months."
Nudge: "Monthly transportation expenses are worth observing to understand where costs are concentrating."
Severity: Low
```

## Design Principles Applied

### No Financial Advice
- ✅ "Your Food spending increased by 50% this month."
- ❌ "You should cut food spending in half."

- ✅ "Your income is stable and predictable."
- ❌ "Now is a good time to invest."

### Clarity First
- Every alert has a clear "WHY" section
- Data-driven reasons, not speculation
- Visual severity indicators

### User Agency
- Users can mark alerts as read
- Users can delete alerts they don't find useful
- No automatic recommendations or action prompts

### Educational Tone
- Questions that encourage reflection
- Patterns rather than judgments
- Learning opportunities highlighted

## Testing Recommendations

### Phase 1 Testing
- Test income detection with sample transactions
- Verify threshold breach calculations
- Test rolling average accuracy over 30 days
- Verify trend detection (increasing/decreasing/stable)

### Phase 2 Testing
- Test Z-score calculations with known distributions
- Verify anomaly threshold (Z > 2)
- Test with outliers (Z > 3 should be high severity)

### Phase 3 Testing
- Verify LLM explanations are factual, not prescriptive
- Verify nudges avoid "should" language
- Test fallback responses when API fails

### Integration Testing
- Full flow: POST /api/insights/generate → alerts created
- Verify alerts appear in UI
- Test mark as read / delete functionality
- Test filtering (limit, unreadOnly)

## Future Enhancements

1. **Smart Scheduling**
   - Auto-generate insights weekly (instead of manual trigger)
   - Send digest emails for high-severity alerts

2. **Trend Prediction**
   - Use historical data to forecast next month's spending
   - Frame as "what typically happens next" not "what will happen"

3. **Comparative Insights** (In Development)
   - Anonymous, aggregate benchmarks
   - Example: "Your Food spending is in the 60th percentile"

4. **Custom Rules**
   - Users can set custom thresholds per category
   - Users can favorite categories to monitor closely

5. **Smart Grouping**
   - Combine related alerts
   - Group alerts by category or time period

6. **Alert Subscriptions**
   - Users choose which alert types to receive
   - Prefer income alerts vs spending alerts

## Status

✅ **Completed**:
- All Phase 1 deterministic rules
- Phase 2 anomaly detection engine
- LLM explanation generation
- LLM educational nudge generation
- Alert model and database
- API endpoints (generate, list, update, delete)
- UI component (InsightsPanel)
- Dashboard integration
- Hard rules enforcement (no advice)

🚀 **Next Steps**:
- Scheduled insight generation (weekly digest)
- Advanced anomaly detection (seasonal patterns)
- Custom threshold configuration
- Historical alert trends
- Performance optimization for large datasets
