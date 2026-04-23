import axios from 'axios';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
const GEMINI_BASE = process.env.GEMINI_BASE || 'https://generativelanguage.googleapis.com/v1beta/models';
const GEMINI_SDK = (process.env.GEMINI_SDK || '').toLowerCase();

function modelUrl() {
  return `${GEMINI_BASE.replace(/\/$/, '')}/${GEMINI_MODEL}:generateContent`;
}

export interface SpendingData {
  totalSpend: number;
  categoryBreakdown: Record<string, number>;
  recentTransactions: Array<{
    title: string;
    amount: number;
    category: string;
    date: string;
  }>;
  monthComparisonPercent?: number;
}

export async function generateInsight(spendingData: SpendingData): Promise<string> {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not defined');
    }

    // Prepare spending summary for Gemini
    const topCategory = Object.entries(spendingData.categoryBreakdown).sort(
      ([, a], [, b]) => b - a
    )[0];

    const prompt = `You are Kash, a friendly and insightful AI financial advisor. Generate a SINGLE SHORT, CALM sentence (max 15 words) about this person's spending. Be positive and non-judgmental.

Spending Data:
- Total this month: ₹${spendingData.totalSpend}
- Top category: ${topCategory?.[0]} (₹${topCategory?.[1]})
- Recent transactions: ${spendingData.recentTransactions.map((t) => `${t.title} (₹${t.amount})`).join(', ')}
${spendingData.monthComparisonPercent ? `- Change vs last month: ${spendingData.monthComparisonPercent}%` : ''}

Generate ONE insight as Kash. Be warm, brief, and actionable. Examples:
- "Your coffee habits are consistent this month. Nice!"
- "You're spending 20% less on food. Let's maintain this!"
- "Weekend groceries spike by 25%. Try meal planning!"

Your response should be ONLY the insight sentence, nothing else.`;

    const response = await axios.post(
      `${modelUrl()}?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    // Extract the text from Gemini response
    const insight =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      'Keep tracking your spending to unlock more insights!';

    console.log('✅ Insight generated from Gemini:', insight);
    return insight;
  } catch (error) {
    console.error('❌ Error generating insight with Gemini:', error);
    // Fallback insights if API fails
    const fallbacks = [
      "Your coffee habits are consistent this month. Nice!",
      "You're managing your spending well. Keep it up!",
      "Weekend spending is higher than usual. Plan ahead!",
      "Transportation costs seem stable. Good budgeting!",
      "Your spending pattern shows discipline. Awesome!",
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }
}

// Helper to transform transaction data into InsightData format
export function transformTransactionsToSpendingData(
  transactions: any[],
  previousMonthTotal: number = 0
): SpendingData {
  // Ensure transactions is always an array
  const txnArray = Array.isArray(transactions) ? transactions : [];
  
  const categoryBreakdown: Record<string, number> = {};
  let totalSpend = 0;

  txnArray.forEach((txn) => {
    const categoryKey = txn.category || 'Other';
    categoryBreakdown[categoryKey] = (categoryBreakdown[categoryKey] || 0) + (txn.amount || 0);
    totalSpend += txn.amount || 0;
  });

  const monthComparisonPercent = previousMonthTotal > 0 
    ? Math.round(((totalSpend - previousMonthTotal) / previousMonthTotal) * 100)
    : 0;

  return {
    totalSpend,
    categoryBreakdown,
    recentTransactions: txnArray.slice(-5).map((txn) => ({
      title: txn.title,
      amount: txn.amount,
      category: txn.category,
      date: new Date(txn.date).toLocaleDateString('en-IN'),
    })),
    monthComparisonPercent,
  };
}

export interface InvestmentReadinessData {
  incomeConsistency: number;
  surplusStability: number;
  expenseDiscipline: number;
  readinessScore: number;
  monthlySurplus: number;
  monthlyExpenses: number;
}

export async function generateInvestmentNarrative(data: InvestmentReadinessData): Promise<string> {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not defined');
    }

    const prompt = `You are Kash AI, a financial clarity assistant. Generate a NON-ADVISORY, plain-English summary (2-3 sentences max) about this person's financial readiness for investing. 

CRITICAL RULES:
- NO buy/sell language
- NO recommendations or advice
- NO calls to action
- ONLY describe what you observe: income patterns, expense consistency, surplus availability
- Be factual and neutral, never prescriptive

Financial Data:
- Income Consistency Score: ${data.incomeConsistency}/100 (how stable their income is)
- Expense Discipline: ${data.expenseDiscipline}/100 (how controlled their spending is)
- Monthly Surplus: ₹${Math.round(data.monthlySurplus)}
- Monthly Expenses: ₹${Math.round(data.monthlyExpenses)}

Examples of good responses:
- "Your income has been consistent over recent months, and you've maintained ₹5000 monthly surplus steadily."
- "Expenses vary by ±20% month-to-month, creating some unpredictability in your surplus."
- "You're averaging ₹3000 monthly surplus with stable expense patterns."

Generate ONE narrative as Kash. Be precise with facts, skip the advice.`;

    const response = await axios.post(
      `${modelUrl()}?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const narrative =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      'Track your financial patterns consistently to build clarity about your readiness.';

    console.log('✅ Investment narrative generated from Gemini:', narrative);
    return narrative;
  } catch (error) {
    console.error('❌ Error generating investment narrative with Gemini:', error);
    // Fallback narratives
    const fallbacks = [
      'Your financial patterns show consistency. Monitor trends over the coming months.',
      'Income and expenses are relatively stable, providing predictability to your finances.',
      'Your surplus varies month-to-month. Track seasonal patterns to understand better.',
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }
}

/**
 * LLM Usage - Generate explanation for anomalies and alerts
 * Explains WHY an insight exists (deterministic reasoning + LLM narrative)
 */
export interface AlertExplanationData {
  type: 'spending_spike' | 'income_drop' | 'anomaly' | 'trend';
  category: string;
  currentValue: number;
  baseline: number;
  variance: number;
  metric?: string;
}

export async function generateAlertExplanation(data: AlertExplanationData): Promise<string> {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not defined');
    }

    const varianceStr = data.variance > 0 ? `↑ +${data.variance.toFixed(1)}%` : `↓ ${data.variance.toFixed(1)}%`;

    const prompt = `You are Kash AI, a financial clarity assistant. Generate a SHORT, FACTUAL explanation (1 sentence, max 20 words) for why this spending pattern exists.

CRITICAL RULES:
- NO advice or recommendations
- NO speculative reasoning ("maybe you...", "could be...")
- ONLY explain the DATA observation
- Always explain WHY an insight exists
- Be neutral and educational

Alert Data:
- Category: ${data.category}
- Current Spending: ₹${Math.round(data.currentValue)}
- Your Baseline: ₹${Math.round(data.baseline)}
- Variance: ${varianceStr}

Examples of good explanations:
- "Your ${data.category} spending is ${data.variance > 0 ? 'higher' : 'lower'} than your typical ₹${Math.round(data.baseline)}."
- "This is ${Math.abs(data.variance).toFixed(0)}% ${data.variance > 0 ? 'above' : 'below'} your average ${data.category} spending."
- "${data.category} spending has been ₹${Math.round(data.currentValue)}, compared to your ₹${Math.round(data.baseline)} baseline."

Generate ONE explanation as Kash. Be factual only.`;

    const response = await axios.post(
      `${modelUrl()}?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const explanation =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      `Your ${data.category} spending is ₹${Math.round(data.currentValue)}, compared to your baseline of ₹${Math.round(data.baseline)}.`;

    console.log('✅ Alert explanation generated:', explanation);
    return explanation;
  } catch (error) {
    console.error('❌ Error generating alert explanation:', error);
    // Fallback explanations
    const fallbacks = [
      `Your ${data.category} spending is ${data.variance > 0 ? 'higher' : 'lower'} than usual.`,
      `This is ${Math.abs(data.variance).toFixed(0)}% ${data.variance > 0 ? 'above' : 'below'} your baseline.`,
      `Current ${data.category} spending: ₹${Math.round(data.currentValue)}.`,
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }
}

/**
 * LLM Usage - Generate educational nudge
 * Provides context without being prescriptive
 */
export interface EducationalNudgeData {
  category: string;
  insight: string; // The detected pattern
  frequency?: number; // How often this pattern occurs (0-100%)
}

export async function generateEducationalNudge(data: EducationalNudgeData): Promise<string> {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not defined');
    }

    const prompt = `You are Kash AI. Generate ONE SHORT, NON-PRESCRIPTIVE educational observation (1-2 sentences, max 25 words) about this spending pattern.

HARD RULES:
- NO "you should" / "you must" / "consider" language
- NO financial advice
- ONLY educational observation
- Frame as a question or observation, not recommendation
- Always explain why the insight exists

Pattern: ${data.insight}
Category: ${data.category}
Frequency: ${data.frequency || 50}% of months

Examples of good nudges:
- "Many people find their ${data.category} spending varies by season. Do you notice a pattern?"
- "Tracking ${data.category} habits monthly helps identify what drives these changes."
- "Your ${data.category} pattern is something to keep observing over time."

Generate ONE nudge as Kash. Be educational, never prescriptive.`;

    const response = await axios.post(
      `${modelUrl()}?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const nudge =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      `Keep tracking your ${data.category} spending to understand your patterns better.`;

    console.log('✅ Educational nudge generated:', nudge);
    return nudge;
  } catch (error) {
    console.error('❌ Error generating educational nudge:', error);
    // Fallback nudges
    const fallbacks = [
      `Tracking ${data.category} helps you understand your spending drivers.`,
      `Many patterns become obvious when observed over time. Keep monitoring!`,
      `Your ${data.category} spending is worth observing consistently.`,
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }
}

// Simple finance-related content check (server-side)
export function isFinanceRelated(text: string): boolean {
  if (!text) return false;
  const lower = text.toLowerCase();
  const financeKeywords = ['spend', 'spending', 'expense', 'expenses', 'budget', 'income', 'salary', 'bill', 'rent', 'grocery', 'food', 'saving', 'savings', 'invest', 'investment', 'loan', 'debt', 'transaction', 'cash', 'portfolio', 'interest', 'emi', 'mortgage', 'subscription'];
  const bannedKeywords = ['politics', 'sex', 'porn', 'violence', 'drugs', 'hate', 'attack', 'terror'];

  // if any banned keyword present -> not finance
  for (const b of bannedKeywords) {
    if (lower.includes(b)) return false;
  }

  // must include at least one finance keyword
  return financeKeywords.some(k => lower.includes(k));
}

export async function generateChatResponse(userMessage: string): Promise<{ allowed: boolean; reply?: string; reason?: string }> {
  try {
    if (!isFinanceRelated(userMessage)) {
      return { allowed: false, reason: 'Only finance-related questions about spending, budgeting, transactions, investments and savings are supported.' };
    }

    if (!GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not defined');
    }

    const system = `You are Kash AI, a friendly financial clarity assistant. LIMIT YOUR RESPONSES: Only answer questions related to personal spending, budgeting, transactions, savings, debt, and basic investment concepts framed in non-advisory terms. Do NOT provide financial advice, recommendations, or calls to action. If the user asks anything outside this scope, reply with a brief refusal that you only handle spending and money-management topics.`;

    const prompt = `${system}\n\nUser: ${userMessage}\n\nRespond concisely (max 80 words), factual, non-advisory.`;

    // If a specialized SDK is requested (e.g., Bytez), use it
    if (GEMINI_SDK === 'bytez') {
      try {
        const BytezModule = await import('bytez.js');
        const Bytez = (BytezModule && (BytezModule.default || BytezModule)) as any;
        const sdk = new Bytez(GEMINI_API_KEY);
        const modelId = GEMINI_MODEL || 'google/gemma-4-E2B-it';
        const model = sdk.model(modelId);
        // Bytez example expects an array of message objects
        const { error, output } = await model.run([
          { role: 'user', content: userMessage },
        ]);

        if (error) {
          throw new Error(typeof error === 'string' ? error : JSON.stringify(error));
        }

        // Output shape may vary; try common fields
        const text = (Array.isArray(output) ? output.map((o: any) => o.content || o.text).join('\n') : output?.content || output?.text) || '';
        return { allowed: true, reply: String(text).trim() || 'I could not generate a response.' };
      } catch (sdkErr) {
        // Fall through to HTTP path with a helpful message
        console.error('Bytez SDK call failed:', sdkErr);
        throw sdkErr;
      }
    }

    // Default: call HTTP generateContent-compatible endpoint
    const response = await axios.post(
      `${modelUrl()}?key=${GEMINI_API_KEY}`,
      {
        contents: [
          { parts: [{ text: prompt }] },
        ],
      },
      { headers: { 'Content-Type': 'application/json' } }
    );

    const reply = response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return { allowed: true, reply: reply || 'I could not generate a response.' };
  } catch (error) {
    console.error('Chat generation error:', error);
    // Try to extract useful message from Axios / API error
    let reason = 'Failed to generate response from LLM.';
    // axios error shape
    // @ts-ignore
    if (error?.response?.data) {
      // @ts-ignore
      reason = String(error.response.data.error?.message || error.response.data.message || JSON.stringify(error.response.data));
    } else if (error?.message) {
      // @ts-ignore
      reason = String(error.message);
    }

    // Special-case model-not-found errors to give actionable guidance
    const lowerReason = reason.toLowerCase();
    if (lowerReason.includes('not found') || lowerReason.includes('not supported') || lowerReason.includes('is not found')) {
      reason = `Model "${GEMINI_MODEL}" not available for generateContent. Set GEMINI_MODEL in .env.local to a supported model (e.g. text-bison-001) or call ListModels to view available models.`;
    }

    // Keep reason short for UI
    if (reason.length > 300) reason = reason.slice(0, 297) + '...';

    return { allowed: false, reason: `LLM error: ${reason}` };
  }
}
